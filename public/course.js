// ==========================================================
// course.js - تفاعل صفحة الدرس
// (الملف محمّل بـ defer، فيشتغل بعد تحميل الصفحة)
// ==========================================================
(function () {
  'use strict';

  // رقم الدرس يُقرأ من وسم body، مثل: <body data-lesson="html-1">
  // فلا تحتاج تغيير هذا الملف مع كل درس جديد.
  var LESSON_ID = document.body.getAttribute('data-lesson') || 'html-1';

  // ---------- 0) التأكد من تسجيل الدخول ----------
  function requireLogin() {
    fetch('/api/me')
      .then(function (response) {
        if (!response.ok) {
          window.location.href = 'index.html';
        }
      })
      .catch(function () {
        // لو السيرفر غير متاح (مثل فتح الملف مباشرة من الجهاز) نكمل بدون فحص
      });
  }

  // ---------- 1) بناء فهرس الدرس تلقائيًا ----------
  function buildToc() {
    var toc = document.getElementById('toc');
    var headings = document.querySelectorAll('main section[id] > h2');
    if (!toc || headings.length === 0) return;

    var title = document.createElement('strong');
    title.className = 'toc-title';
    title.textContent = 'محتويات الدرس';

    var list = document.createElement('ol');
    headings.forEach(function (h2) {
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = '#' + h2.parentElement.id;
      a.textContent = h2.textContent;
      li.appendChild(a);
      list.appendChild(li);
    });

    toc.appendChild(title);
    toc.appendChild(list);

    highlightActiveSection(toc);
  }

  // تمييز القسم الذي يقرأه المستخدم الآن داخل الفهرس
  function highlightActiveSection(toc) {
    if (!('IntersectionObserver' in window)) return;

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          toc.querySelectorAll('a').forEach(function (a) {
            a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id);
          });
        });
      },
      { rootMargin: '0px 0px -70% 0px' }
    );

    document.querySelectorAll('main section[id]').forEach(function (section) {
      observer.observe(section);
    });
  }

  // ---------- 2) زر نسخ الكود داخل كل مربع كود ----------
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    // طريقة بديلة عند فتح الملف مباشرة من الجهاز (file://)
    return new Promise(function (resolve, reject) {
      var area = document.createElement('textarea');
      area.value = text;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand('copy') ? resolve() : reject();
      } catch (err) {
        reject(err);
      } finally {
        document.body.removeChild(area);
      }
    });
  }

  function addCopyButtons() {
    document.querySelectorAll('pre').forEach(function (pre) {
      var code = pre.querySelector('code');
      if (!code) return;

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'copy-btn';
      btn.textContent = 'نسخ';

      btn.addEventListener('click', function () {
        copyText(code.textContent).then(
          function () {
            btn.textContent = 'تم النسخ ✓';
            btn.classList.add('copied');
          },
          function () {
            btn.textContent = 'تعذّر النسخ';
          }
        ).then(function () {
          setTimeout(function () {
            btn.textContent = 'نسخ';
            btn.classList.remove('copied');
          }, 1800);
        });
      });

      pre.appendChild(btn);
    });
  }

  // ---------- 3) شريط تقدم القراءة ----------
  function setupProgressBar() {
    var bar = document.getElementById('progress-bar');
    if (!bar) return;

    function update() {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var percent = max > 0 ? (window.scrollY / max) * 100 : 0;
      bar.style.width = Math.min(100, Math.max(0, percent)) + '%';
    }

    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  // ---------- 4) أسئلة نهاية الدرس (تُقرأ من ملف الدرس في فولدر quizzes) ----------
  function buildQuiz(questions, beforeNode) {
    var section = document.createElement('section');
    section.id = 'quiz';

    var heading = document.createElement('h2');
    heading.textContent = 'اختبر نفسك';
    section.appendChild(heading);

    var intro = document.createElement('p');
    intro.textContent = 'أجب عن الأسئلة التالية لتتأكد أنك فهمت الدرس. لو أخطأت جرّب إجابة أخرى.';
    section.appendChild(intro);

    var result = document.createElement('p');
    result.className = 'quiz-result';
    result.setAttribute('aria-live', 'polite');

    var answered = 0;
    var firstTry = 0;

    questions.forEach(function (item, questionIndex) {
      var box = document.createElement('div');
      box.className = 'quiz-question';
      box.setAttribute('role', 'group');

      var text = document.createElement('p');
      text.className = 'quiz-text';
      text.id = 'quiz-question-' + (questionIndex + 1);
      text.textContent = (questionIndex + 1) + '. ' + item.q;
      box.setAttribute('aria-labelledby', text.id);
      box.appendChild(text);

      var options = document.createElement('div');
      options.className = 'quiz-options';

      var feedback = document.createElement('p');
      feedback.className = 'quiz-feedback';
      feedback.setAttribute('aria-live', 'polite');

      var attempts = 0;
      var finished = false;

      item.options.forEach(function (optionText, optionIndex) {
        var option = document.createElement('button');
        option.type = 'button';
        option.className = 'quiz-option';
        option.dir = 'auto';
        option.textContent = optionText;

        option.addEventListener('click', function () {
          if (finished) return;
          attempts++;

          if (optionIndex === item.answer) {
            finished = true;
            option.classList.add('correct');

            options.querySelectorAll('.quiz-option').forEach(function (button) {
              button.disabled = true;
            });

            feedback.className = 'quiz-feedback ok';
            feedback.textContent = '✓ إجابة صحيحة. ' + (item.explain || '');

            answered++;
            if (attempts === 1) firstTry++;

            if (answered === questions.length) {
              result.textContent =
                '🎉 أنهيت الاختبار! أجبت صح من أول مرة على ' +
                firstTry + ' من ' + questions.length + ' أسئلة.';
            }
          } else {
            option.classList.add('wrong');
            option.disabled = true;
            feedback.className = 'quiz-feedback no';
            feedback.textContent = '✗ إجابة خاطئة، جرّب إجابة أخرى.';
          }
        });

        options.appendChild(option);
      });

      box.appendChild(options);
      box.appendChild(feedback);
      section.appendChild(box);
    });

    section.appendChild(result);
    beforeNode.parentNode.insertBefore(section, beforeNode);
  }

  function setupQuiz() {
    var anchor = document.querySelector('.complete-box');
    if (!anchor) return Promise.resolve();

    // كل درس له ملف أسئلة باسمه، مثل: quizzes/html-8.json
    return fetch('quizzes/' + encodeURIComponent(LESSON_ID) + '.json')
      .then(function (response) {
        return response.ok ? response.json() : null;
      })
      .then(function (questions) {
        if (Array.isArray(questions) && questions.length > 0) {
          buildQuiz(questions, anchor);
        }
      })
      .catch(function () {
        // لو ملف الأسئلة غير موجود أو فيه خطأ، يكمل الدرس بدون أسئلة
      });
  }

  // ---------- 5) زر "أنهيت هذا الدرس" (يحفظ في حسابك على السيرفر) ----------
  function setupCompleteButton() {
    var btn = document.getElementById('complete-btn');
    if (!btn) return;

    // رسالة صغيرة تحت الزر
    var message = document.createElement('p');
    message.setAttribute('aria-live', 'polite');
    message.style.margin = '10px 0 0';
    message.style.fontSize = '0.95rem';
    btn.parentNode.appendChild(message);

    function say(text, ok) {
      message.textContent = text;
      message.style.color = ok ? '#16a34a' : '#dc2626';
    }

    function render(done) {
      btn.classList.toggle('done', done);
      btn.disabled = done;
      btn.textContent = done ? '✓ تم إنهاء الدرس' : 'أنهيت هذا الدرس';
      btn.setAttribute('aria-pressed', done ? 'true' : 'false');
    }

    render(false);

    // هل أنهى المستخدم هذا الدرس قبل كده؟
    fetch('/api/progress')
      .then(function (response) {
        if (response.status === 401) {
          window.location.href = 'index.html';
          return null;
        }
        return response.ok ? response.json() : null;
      })
      .then(function (progress) {
        if (progress) {
          render(progress.completedLessons.indexOf(LESSON_ID) !== -1);
        }
      })
      .catch(function () {});

    btn.addEventListener('click', function () {
      btn.disabled = true;
      say('', true);

      fetch('/api/progress/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lessonId: LESSON_ID })
      })
        .then(function (response) {
          return response.json().then(function (data) {
            return { ok: response.ok, status: response.status, data: data };
          });
        })
        .then(function (result) {
          if (result.ok) {
            render(true);
            if (result.data.earnedXp > 0) {
              say('أحسنت! حصلت على ' + result.data.earnedXp + ' XP 🎉', true);
            }
          } else if (result.status === 401) {
            window.location.href = 'index.html';
          } else {
            btn.disabled = false;
            say(
              result.status === 403
                ? 'أنهِ الدرس السابق أولاً.'
                : 'تعذّر حفظ التقدم. حاول مرة أخرى.',
              false
            );
          }
        })
        .catch(function () {
          btn.disabled = false;
          say('تعذّر الاتصال بالسيرفر. حاول مرة أخرى.', false);
        });
    });
  }

  // ---------- تشغيل كل شيء ----------
  requireLogin();
  addCopyButtons();
  setupProgressBar();
  setupCompleteButton();

  // نبني الأسئلة أولاً ثم الفهرس، عشان يظهر فيه قسم «اختبر نفسك»
  setupQuiz().then(buildToc);
})();