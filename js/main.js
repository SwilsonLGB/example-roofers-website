/* ==========================================================================
   Example Roofers Ltd — main.js

   01  Helpers
   02  Sticky header
   03  Services dropdown (hover, focus, Escape, outside click, arrow keys)
   04  Mobile navigation (focus trap, scroll lock, services accordion)
   05  FAQ accordion
   06  Project lightbox
   07  Enquiry form validation and submission
   08  Reveal on scroll
   ========================================================================== */

(function () {
  'use strict';

  /* ----------------------------------------------------------------------
     01  Helpers
     ---------------------------------------------------------------------- */

  var root = document.documentElement;
  var FOCUSABLE =
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  function $(sel, ctx) {
    return (ctx || document).querySelector(sel);
  }

  function $$(sel, ctx) {
    return Array.prototype.slice.call((ctx || document).querySelectorAll(sel));
  }

  function token(name, fallback) {
    var v = getComputedStyle(root).getPropertyValue(name).trim();
    return v || fallback;
  }

  /* ----------------------------------------------------------------------
     02  Sticky header — padding and hairline change only
     ---------------------------------------------------------------------- */

  var header = $('.site-header');

  if (header) {
    var stuck = false;
    var onScroll = function () {
      var next = window.scrollY > 12;
      if (next !== stuck) {
        stuck = next;
        header.classList.toggle('is-stuck', stuck);
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ----------------------------------------------------------------------
     03  Services dropdown
     ---------------------------------------------------------------------- */

  var dropItem = $('.nav__item--has-menu');

  if (dropItem) {
    var dropTrigger = $('.nav__toggle', dropItem);
    var dropPanel = $('.nav__panel', dropItem);
    var dropLinks = $$('a', dropPanel);
    var closeTimer = null;
    var CLOSE_DELAY = 220;
    var openedByHover = false;
    var returningFocus = false;

    var isOpen = function () {
      return dropTrigger.getAttribute('aria-expanded') === 'true';
    };

    var setOpen = function (open) {
      window.clearTimeout(closeTimer);
      dropItem.setAttribute('data-open', open ? 'true' : 'false');
      dropTrigger.setAttribute('aria-expanded', open ? 'true' : 'false');
    };

    /* Short delay so crossing the gap between trigger and panel, or clipping a
       corner on the way past, does not snap the panel shut. */
    var closeSoon = function () {
      window.clearTimeout(closeTimer);
      closeTimer = window.setTimeout(function () {
        openedByHover = false;
        setOpen(false);
      }, CLOSE_DELAY);
    };

    /* Close and put focus back on the trigger. The flag stops the focusin
       handler below from reading that focus move as a reason to re-open. */
    var closeAndReturn = function () {
      returningFocus = true;
      setOpen(false);
      dropTrigger.focus();
      returningFocus = false;
      openedByHover = false;
    };

    setOpen(false);

    dropItem.addEventListener('mouseenter', function () {
      openedByHover = true;
      setOpen(true);
    });

    dropItem.addEventListener('mouseleave', closeSoon);

    /* Pressing the mouse on the trigger focuses it, and focus opens the panel,
       so by the time the click fires the panel is open whatever it was before.
       Record the real state at mousedown and judge the click on that. */
    var openAtPointerDown = false;

    dropTrigger.addEventListener('mousedown', function () {
      openAtPointerDown = isOpen();
    });

    /* A click on a panel already opened by hover means "I want this one", so
       it moves into the list rather than shutting the panel the user is
       pointing at. Otherwise it is a plain toggle, as touch and keyboard need. */
    dropTrigger.addEventListener('click', function (e) {
      /* detail is 0 when the click came from Enter or Space, not a pointer. */
      var wasOpen = e.detail > 0 ? openAtPointerDown : isOpen();
      openAtPointerDown = false;

      if (openedByHover && wasOpen) {
        openedByHover = false;
        if (dropLinks.length) {
          dropLinks[0].focus();
        }
        return;
      }

      openedByHover = false;
      setOpen(!wasOpen);

      if (!wasOpen && dropLinks.length) {
        dropLinks[0].focus();
      }
    });

    /* Keyboard focus anywhere inside the item opens it; focus leaving closes it. */
    dropItem.addEventListener('focusin', function () {
      if (!returningFocus) {
        setOpen(true);
      }
    });

    dropItem.addEventListener('focusout', function (e) {
      if (!dropItem.contains(e.relatedTarget)) {
        openedByHover = false;
        setOpen(false);
      }
    });

    dropItem.addEventListener('keydown', function (e) {
      var i = dropLinks.indexOf(document.activeElement);

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setOpen(true);
        dropLinks[i < 0 ? 0 : Math.min(i + 1, dropLinks.length - 1)].focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (i <= 0) {
          closeAndReturn();
        } else {
          dropLinks[i - 1].focus();
        }
      } else if (e.key === 'Home' && i > -1) {
        e.preventDefault();
        dropLinks[0].focus();
      } else if (e.key === 'End' && i > -1) {
        e.preventDefault();
        dropLinks[dropLinks.length - 1].focus();
      }
    });

    /* Escape closes it from anywhere on the page, including when the panel was
       opened by hover and focus is still out on the document. */
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || !isOpen()) {
        return;
      }
      if (dropItem.contains(document.activeElement)) {
        closeAndReturn();
      } else {
        openedByHover = false;
        setOpen(false);
      }
    });

    document.addEventListener('click', function (e) {
      if (!dropItem.contains(e.target)) {
        openedByHover = false;
        setOpen(false);
      }
    });
  }

  /* ----------------------------------------------------------------------
     04  Mobile navigation
     ---------------------------------------------------------------------- */

  var navToggle = $('.nav-toggle');
  var mobileNav = $('.mobile-nav');

  if (navToggle && mobileNav) {
    var navClose = $('.mobile-nav__close', mobileNav);
    var lastFocused = null;
    var mq = window.matchMedia('(max-width: ' + token('--bp-mobile-nav', '1024px') + ')');

    var openNav = function () {
      lastFocused = document.activeElement;
      mobileNav.hidden = false;
      navToggle.setAttribute('aria-expanded', 'true');
      document.body.classList.add('is-locked');
      (navClose || mobileNav).focus();
    };

    var closeNav = function (restore) {
      mobileNav.hidden = true;
      navToggle.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('is-locked');
      if (restore !== false && lastFocused) {
        lastFocused.focus();
      }
    };

    navToggle.addEventListener('click', function () {
      if (navToggle.getAttribute('aria-expanded') === 'true') {
        closeNav();
      } else {
        openNav();
      }
    });

    if (navClose) {
      navClose.addEventListener('click', function () {
        closeNav();
      });
    }

    /* Escape closes; Tab is trapped inside the open panel. */
    mobileNav.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeNav();
        return;
      }

      if (e.key !== 'Tab') {
        return;
      }

      var items = $$(FOCUSABLE, mobileNav).filter(function (el) {
        return el.offsetParent !== null;
      });

      if (!items.length) {
        return;
      }

      var first = items[0];
      var last = items[items.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });

    /* Services accordion inside the panel */
    $$('.mobile-nav__sub-toggle', mobileNav).forEach(function (btn) {
      var panel = document.getElementById(btn.getAttribute('aria-controls'));
      if (!panel) {
        return;
      }
      btn.addEventListener('click', function () {
        var open = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', open ? 'false' : 'true');
        panel.hidden = open;
      });
    });

    /* Moving to a desktop width must not leave a locked body behind. */
    var onChange = function () {
      if (!mq.matches && !mobileNav.hidden) {
        closeNav(false);
      }
    };

    if (mq.addEventListener) {
      mq.addEventListener('change', onChange);
    } else if (mq.addListener) {
      mq.addListener(onChange);
    }
  }

  /* ----------------------------------------------------------------------
     05  FAQ accordion
     ---------------------------------------------------------------------- */

  $$('.faq__trigger').forEach(function (btn) {
    var panel = document.getElementById(btn.getAttribute('aria-controls'));
    if (!panel) {
      return;
    }
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', open ? 'false' : 'true');
      panel.hidden = open;
    });
  });

  /* ----------------------------------------------------------------------
     06  Project lightbox
     Each trigger is a real link to the full-size photograph, so with
     JavaScript off the image simply opens.
     ---------------------------------------------------------------------- */

  var lightbox = $('.lightbox');

  if (lightbox) {
    var lbImage = $('.lightbox__frame img', lightbox);
    var lbTitle = $('.lightbox__caption b', lightbox);
    var lbText = $('.lightbox__caption span', lightbox);
    var lbClose = $('.lightbox__close', lightbox);
    var lbReturn = null;

    var closeBox = function () {
      lightbox.hidden = true;
      document.body.classList.remove('is-locked');
      lbImage.removeAttribute('src');
      if (lbReturn) {
        lbReturn.focus();
      }
    };

    $$('[data-lightbox]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        lbReturn = link;
        lbImage.src = link.getAttribute('href');
        lbImage.alt = link.getAttribute('data-alt') || '';
        lbTitle.textContent = link.getAttribute('data-title') || '';
        lbText.textContent = link.getAttribute('data-detail') || '';
        lightbox.hidden = false;
        document.body.classList.add('is-locked');
        lbClose.focus();
      });
    });

    lbClose.addEventListener('click', closeBox);

    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) {
        closeBox();
      }
    });

    lightbox.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeBox();
      } else if (e.key === 'Tab') {
        e.preventDefault();
        lbClose.focus();
      }
    });
  }

  /* ----------------------------------------------------------------------
     07  Enquiry form
     Validation only. Nothing here reports a submission that did not happen.
     ---------------------------------------------------------------------- */

  var form = $('.enquiry-form');

  if (form) {
    var status = $('#form-status');
    var statusBody = $('#form-status-body');

    var RULES = {
      name: {
        test: function (v) {
          return v.trim().length >= 2;
        },
        message: 'Please enter your name so we know who we are quoting for.'
      },
      telephone: {
        test: function (v) {
          return (v.match(/\d/g) || []).length >= 10;
        },
        message: 'Please enter a telephone number with at least 10 digits, for example 01772 123456.'
      },
      email: {
        test: function (v) {
          return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
        },
        message: 'Please enter an email address in the form name@example.co.uk.'
      },
      postcode: {
        test: function (v) {
          return /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i.test(v.trim());
        },
        message: 'Please enter the full property postcode, for example PR1 2AB.'
      },
      service: {
        test: function (v) {
          return v !== '';
        },
        message: 'Please choose the work you need, or pick "Something else".'
      },
      message: {
        test: function (v) {
          return v.trim().length >= 10;
        },
        message: 'Please tell us a little about the roof, in at least ten characters.'
      },
      consent: {
        test: function (v, field) {
          return field.checked;
        },
        message: 'Please tick the box to confirm we may use your details to reply.'
      }
    };

    var fieldWrap = function (el) {
      return el.closest('.field');
    };

    var showError = function (el, message) {
      var wrap = fieldWrap(el);
      var slot = $('.field__error', wrap);
      wrap.setAttribute('data-invalid', 'true');
      el.setAttribute('aria-invalid', 'true');
      if (slot) {
        slot.textContent = message;
      }
    };

    var clearError = function (el) {
      var wrap = fieldWrap(el);
      var slot = $('.field__error', wrap);
      wrap.removeAttribute('data-invalid');
      el.removeAttribute('aria-invalid');
      if (slot) {
        slot.textContent = '';
      }
    };

    var validateField = function (el) {
      var rule = RULES[el.name];
      if (!rule) {
        return true;
      }
      if (rule.test(el.value, el)) {
        clearError(el);
        return true;
      }
      showError(el, rule.message);
      return false;
    };

    var controls = $$('[name]', form).filter(function (el) {
      return RULES[el.name];
    });

    controls.forEach(function (el) {
      el.addEventListener('blur', function () {
        validateField(el);
      });
      el.addEventListener('input', function () {
        if (fieldWrap(el).getAttribute('data-invalid') === 'true') {
          validateField(el);
        }
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var firstBad = null;

      controls.forEach(function (el) {
        if (!validateField(el) && !firstBad) {
          firstBad = el;
        }
      });

      if (firstBad) {
        status.hidden = true;
        firstBad.focus();
        return;
      }

      var endpoint = form.getAttribute('data-endpoint');

      /* ------------------------------------------------------------------
         No endpoint has been supplied. Say so plainly and give the
         telephone number and email address as working alternatives.
         ------------------------------------------------------------------ */
      if (!endpoint) {
        status.hidden = false;
        status.focus();
        return;
      }

      /* ------------------------------------------------------------------
         An endpoint IS supplied — real request, real success and error
         handling. To switch this on, add data-endpoint to the <form> tag:

           Formspree     data-endpoint="https://formspree.io/f/XXXXXXXX"
           Netlify Forms remove this script path entirely, add
                         netlify to the <form> tag and let Netlify post it
           Own server    data-endpoint="/api/enquiry"  (expects JSON)
         ------------------------------------------------------------------ */
      var submitBtn = $('button[type="submit"]', form);
      submitBtn.disabled = true;

      fetch(endpoint, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(form)
      })
        .then(function (res) {
          if (!res.ok) {
            throw new Error('HTTP ' + res.status);
          }
          statusBody.innerHTML =
            '<h3>Enquiry received</h3><p>Thank you. Your enquiry has been sent. ' +
            'If it is urgent, please ring instead.</p>';
          status.hidden = false;
          status.focus();
          form.reset();
        })
        .catch(function () {
          statusBody.innerHTML =
            '<h3>The enquiry did not send</h3><p>Something went wrong on the way to our ' +
            'inbox, so nothing has reached us. Please ring or email instead.</p>';
          status.hidden = false;
          status.focus();
        })
        .then(function () {
          submitBtn.disabled = false;
        });
    });
  }

  /* ----------------------------------------------------------------------
     08  Reveal on scroll
     ---------------------------------------------------------------------- */

  var targets = $$('.reveal');

  if (targets.length) {
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced || !('IntersectionObserver' in window)) {
      targets.forEach(function (el) {
        el.classList.add('is-in');
      });
    } else {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-in');
              io.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.06 }
      );
      targets.forEach(function (el) {
        io.observe(el);
      });
    }
  }
})();
