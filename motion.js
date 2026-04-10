/**
 * SBTI 动效：GSAP + ScrollTrigger
 * 尊重 prefers-reduced-motion
 */
(function () {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let testMotionCtx = null;
  let resultMotionCtx = null;
  let introEntranceDone = false;

  function hasLibs() {
    return typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';
  }

  /** 首屏文案入场（仅首次） */
  function initIntroMotion() {
    if (!hasLibs() || reduceMotion) return;
    gsap.registerPlugin(ScrollTrigger);

    var inner = document.querySelector('.hero-apple__inner');
    if (inner && !introEntranceDone) {
      gsap.set(inner.children, { autoAlpha: 0, y: 28 });
      gsap.to(inner.children, {
        autoAlpha: 1,
        y: 0,
        duration: 0.75,
        stagger: 0.12,
        ease: 'power2.out',
        delay: 0.08
      });
      introEntranceDone = true;
    }

    ScrollTrigger.refresh();
  }

  /** 从其他屏返回首屏：重播入场动效 */
  function onReturnToIntro() {
    introEntranceDone = false;
    gsap.delayedCall(0.05, initIntroMotion);
  }

  /** 题目卡片滚动入场 */
  function afterQuestionsRendered() {
    if (!hasLibs() || reduceMotion) return;
    gsap.registerPlugin(ScrollTrigger);
    if (testMotionCtx) testMotionCtx.revert();
    testMotionCtx = gsap.context(function () {
      gsap.utils.toArray('#questionList .question').forEach(function (el) {
        gsap.fromTo(
          el,
          { autoAlpha: 0, y: 32 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.48,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              toggleActions: 'play none none none'
            }
          }
        );
      });
    }, '#test');
    ScrollTrigger.refresh();
  }

  /** 结果页整块入场 */
  function animateResultEnter() {
    if (!hasLibs() || reduceMotion) return;
    gsap.registerPlugin(ScrollTrigger);
    if (resultMotionCtx) resultMotionCtx.revert();
    resultMotionCtx = gsap.context(function () {
      var tl = gsap.timeline({ defaults: { ease: 'power2.out' } });
      tl.from('.result-top', { autoAlpha: 0, y: 40, duration: 0.55 })
        .from('.analysis-box', { autoAlpha: 0, y: 28, duration: 0.45 }, '-=0.32')
        .from('.dim-box', { autoAlpha: 0, y: 28, duration: 0.45 }, '-=0.32')
        .from('.note-box', { autoAlpha: 0, y: 22, duration: 0.4 }, '-=0.28')
        .from('.author-box', { autoAlpha: 0, y: 18, duration: 0.38 }, '-=0.26')
        .from('.result-actions', { autoAlpha: 0, y: 14, duration: 0.36 }, '-=0.22');
      var items = gsap.utils.toArray('.dim-item');
      if (items.length) {
        tl.from(
          items,
          { autoAlpha: 0, y: 14, duration: 0.32, stagger: 0.035 },
          '-=0.35'
        );
      }
    }, '#result');
    ScrollTrigger.refresh();
  }

  function onScreenChange(name) {
    if (!hasLibs()) return;
    if (name !== 'test' && testMotionCtx) {
      testMotionCtx.revert();
      testMotionCtx = null;
    }
    if (name !== 'result' && resultMotionCtx) {
      resultMotionCtx.revert();
      resultMotionCtx = null;
    }
    if (name === 'intro') {
      onReturnToIntro();
    }
    ScrollTrigger.refresh();
  }

  window.SBTI_Motion = {
    init: function () {
      if (!hasLibs()) return;
      gsap.registerPlugin(ScrollTrigger);
      initIntroMotion();
    },
    afterQuestionsRendered: afterQuestionsRendered,
    animateResultEnter: function () {
      requestAnimationFrame(function () {
        animateResultEnter();
      });
    },
    onScreenChange: onScreenChange
  };

  function boot() {
    if (window.SBTI_Motion && window.SBTI_Motion.init) window.SBTI_Motion.init();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
