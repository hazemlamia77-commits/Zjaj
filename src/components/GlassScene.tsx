import { useEffect, useRef } from "react";
import type * as T from "three";

/**
 * مشهد Three.js خفيف لألواح زجاجية عائمة — يُحمّل ديناميكيًا خلف محتوى البطل.
 * - بدون نماذج خارجية، فقط ألواح شفافة بحواف مضيئة وانعكاسات لونية.
 * - يحترم prefers-reduced-motion والجوال: إطار ثابت أو إخفاء كامل عند الحاجة.
 * - يتوقف عند خروج القسم من الشاشة لتوفير البطارية.
 */
export default function GlassScene() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let disposed = false;
    let cleanup: (() => void) | undefined;

    (async () => {
      const THREE = await import("three");
      if (disposed || !mountRef.current) return;
      const mount = mountRef.current;

      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const isSmallScreen = window.innerWidth < 768;

      let renderer: T.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
      } catch {
        return; // WebGL غير متاح — تبقى الخلفية CSS الاحتياطية مرئية
      }

      renderer.setPixelRatio(Math.min(window.devicePixelRatio, isSmallScreen ? 1.5 : 2));
      renderer.setSize(mount.clientWidth, mount.clientHeight);
      mount.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      scene.fog = new THREE.Fog(0x0b1114, 9, 22);

      const camera = new THREE.PerspectiveCamera(42, mount.clientWidth / mount.clientHeight, 0.1, 100);
      camera.position.set(0, 0.4, 11);

      // إضاءة مسرحية هادئة
      scene.add(new THREE.AmbientLight(0xbfd9e2, 0.55));
      const key = new THREE.PointLight(0x9fd8e8, 60, 30);
      key.position.set(-5, 4, 6);
      scene.add(key);
      const rim = new THREE.PointLight(0xffffff, 34, 30);
      rim.position.set(6, -3, 4);
      scene.add(rim);
      const warm = new THREE.PointLight(0xffe3b8, 14, 24);
      warm.position.set(2, 5, -2);
      scene.add(warm);

      const group = new THREE.Group();
      scene.add(group);

      // مكوّنات الألواح: [العرض, الارتفاع, الموضع, الدوران]
      const paneSpecs: Array<{
        w: number;
        h: number;
        pos: [number, number, number];
        rot: [number, number, number];
        tint: number;
      }> = [
        { w: 3.4, h: 5.2, pos: [-4.4, 0.1, -1.2], rot: [0.12, 0.5, -0.06], tint: 0xbfe6f2 },
        { w: 2.4, h: 4.0, pos: [-2.2, -0.7, 0.6], rot: [-0.08, 0.28, 0.1], tint: 0xd6f0f7 },
        { w: 2.9, h: 4.6, pos: [3.9, 0.5, -0.8], rot: [0.06, -0.46, 0.05], tint: 0xa9dcea },
        { w: 1.9, h: 3.2, pos: [5.6, -1.2, 1.2], rot: [-0.14, -0.3, -0.12], tint: 0xcfe9f2 },
        { w: 1.5, h: 2.6, pos: [1.4, 2.3, -2.4], rot: [0.2, 0.35, 0.16], tint: 0xeaf7fb },
        { w: 1.2, h: 2.0, pos: [-5.9, 2.0, -2.0], rot: [0.1, 0.62, -0.2], tint: 0x9fd4e6 },
      ];

      const panes: Array<{ mesh: T.Mesh; baseY: number; phase: number; speed: number }> = [];

      paneSpecs.forEach((spec, i) => {
        const geo = new THREE.BoxGeometry(spec.w, spec.h, 0.07);
        const mat = new THREE.MeshPhysicalMaterial({
          color: spec.tint,
          metalness: 0.05,
          roughness: 0.06,
          transparent: true,
          opacity: 0.22,
          clearcoat: 1,
          clearcoatRoughness: 0.12,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(...spec.pos);
        mesh.rotation.set(...spec.rot);

        // حواف مضيئة رقيقة للألواح
        const edges = new THREE.LineSegments(
          new THREE.EdgesGeometry(geo),
          new THREE.LineBasicMaterial({ color: 0xd8f2f8, transparent: true, opacity: 0.65 }),
        );
        mesh.add(edges);

        // شريط ضوئي مائل داخل بعض الألواح يحاكي انعكاس الضوء
        if (i % 2 === 0) {
          const streakGeo = new THREE.PlaneGeometry(spec.w * 0.32, spec.h * 1.05);
          const streakMat = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.09,
            side: THREE.DoubleSide,
            depthWrite: false,
          });
          const streak = new THREE.Mesh(streakGeo, streakMat);
          streak.position.set(-spec.w * 0.18, 0, 0.05);
          streak.rotation.z = 0.42;
          mesh.add(streak);
        }

        group.add(mesh);
        panes.push({ mesh, baseY: spec.pos[1], phase: i * 1.37, speed: 0.35 + (i % 3) * 0.12 });
      });

      // جسيمات غبار ضوئي خفيفة في العمق
      const particleCount = isSmallScreen ? 90 : 180;
      const positions = new Float32Array(particleCount * 3);
      for (let i = 0; i < particleCount; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 18;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
        positions[i * 3 + 2] = -Math.random() * 6 - 1;
      }
      const particleGeo = new THREE.BufferGeometry();
      particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const particles = new THREE.Points(
        particleGeo,
        new THREE.PointsMaterial({
          color: 0xbfe0ec,
          size: 0.045,
          transparent: true,
          opacity: 0.55,
          depthWrite: false,
        }),
      );
      scene.add(particles);

      // تتبّع حركة المؤشر لميلان خفيف (Parallax)
      const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
      const onPointer = (e: PointerEvent) => {
        pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
        pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
      };
      if (!reduceMotion) window.addEventListener("pointermove", onPointer, { passive: true });

      let raf = 0;
      let running = true;
      const clock = new THREE.Clock();

      const renderFrame = () => {
        const t = clock.getElapsedTime();
        panes.forEach((p) => {
          p.mesh.position.y = p.baseY + Math.sin(t * p.speed + p.phase) * 0.16;
          p.mesh.rotation.z += Math.sin(t * 0.4 + p.phase) * 0.00035;
        });
        particles.rotation.y = t * 0.012;

        pointer.x += (pointer.tx - pointer.x) * 0.045;
        pointer.y += (pointer.ty - pointer.y) * 0.045;
        group.rotation.y = pointer.x * 0.16;
        group.rotation.x = pointer.y * 0.08;
        camera.position.x = pointer.x * 0.7;
        camera.position.y = 0.4 - pointer.y * 0.45;
        camera.lookAt(0, 0, -1);

        renderer.render(scene, camera);
      };

      const loop = () => {
        if (!running) return;
        renderFrame();
        raf = requestAnimationFrame(loop);
      };

      if (reduceMotion) {
        renderFrame(); // لقطة ثابتة واحدة
      } else {
        loop();
      }

      // إيقاف الرسم عند خروج القسم من الشاشة أو إخفاء التبويب
      const visibility = new IntersectionObserver(
        (entries) => {
          const visible = entries[0]?.isIntersecting ?? false;
          if (reduceMotion) return;
          if (visible && !running) {
            running = true;
            loop();
          } else if (!visible) {
            running = false;
            cancelAnimationFrame(raf);
          }
        },
        { threshold: 0.02 },
      );
      visibility.observe(mount);

      const onResize = () => {
        const w = mount.clientWidth;
        const h = mount.clientHeight;
        if (!w || !h) return;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        if (reduceMotion) renderFrame();
      };
      const resizeObserver = new ResizeObserver(onResize);
      resizeObserver.observe(mount);

      cleanup = () => {
        running = false;
        cancelAnimationFrame(raf);
        window.removeEventListener("pointermove", onPointer);
        visibility.disconnect();
        resizeObserver.disconnect();
        scene.traverse((obj) => {
          if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments || obj instanceof THREE.Points) {
            obj.geometry.dispose();
            const m = obj.material as T.Material | T.Material[];
            if (Array.isArray(m)) m.forEach((x) => x.dispose());
            else m.dispose();
          }
        });
        renderer.dispose();
        mount.removeChild(renderer.domElement);
      };
    })();

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, []);

  return <div ref={mountRef} className="absolute inset-0" aria-hidden="true" />;
}
