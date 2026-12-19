(function ($) {
    "use strict";

    // Spinner
    var spinner = function () {
        setTimeout(function () {
            if ($('#spinner').length > 0) {
                $('#spinner').removeClass('show');
            }
        }, 1);
    };
    spinner();

    // Initiate wowjs
    if (typeof WOW === 'function') {
        new WOW().init();
    }

    // Sticky Navbar
    $(window).scroll(function () {
        if ($(this).scrollTop() > 45) {
            $('.navbar').addClass('sticky-top shadow-sm');
        } else {
            $('.navbar').removeClass('sticky-top shadow-sm');
        }
    });

    // Smooth scrolling for in-page hash links only
    $(".navbar-nav a").on('click', function (event) {
        if (this.pathname === window.location.pathname && this.hash !== "" && $(this.hash).length) {
            event.preventDefault();
            $('html, body').animate({
                scrollTop: $(this.hash).offset().top - 70
            }, 800, 'easeInOutExpo');
        }
    });

    // Back to top button
    $(window).scroll(function () {
        if ($(this).scrollTop() > 100) {
            $('.back-to-top').fadeIn('slow');
        } else {
            $('.back-to-top').fadeOut('slow');
        }
    });
    $('.back-to-top').click(function () {
        $('html, body').animate({ scrollTop: 0 }, 900, 'easeInOutExpo');
        return false;
    });

    // Facts counter
    if ($('[data-toggle="counter-up"]').length) {
        $('[data-toggle="counter-up"]').counterUp({
            delay: 10,
            time: 1800
        });
    }

    // Mockup carousel: native Bootstrap 5 Carousel + smooth live mouse/touch drag
    var mockupCarousels = document.querySelectorAll('.wabil-mockup-carousel');
    mockupCarousels.forEach(function (carouselEl) {
        if (typeof bootstrap === 'undefined' || !bootstrap.Carousel) return;
        var inner = carouselEl.querySelector('.carousel-inner');
        var instance = bootstrap.Carousel.getOrCreateInstance(carouselEl, {
            interval: 4200,
            pause: 'hover',
            touch: false,
            wrap: true
        });

        carouselEl.querySelectorAll('img').forEach(function (img) {
            img.setAttribute('draggable', 'false');
        });

        var startX = 0;
        var startY = 0;
        var lastDeltaX = 0;
        var isDragging = false;
        var horizontalLock = false;
        var threshold = 40;

        function resetInner() {
            if (!inner) return;
            inner.style.transition = 'transform 0.25s ease';
            inner.style.transform = '';
            setTimeout(function () {
                if (!isDragging && inner) inner.style.transition = '';
            }, 260);
        }

        function onStart(clientX, clientY, target) {
            if (target && target.closest('button, a, .carousel-indicators')) return;
            startX = clientX;
            startY = clientY;
            lastDeltaX = 0;
            isDragging = true;
            horizontalLock = false;
            carouselEl.classList.add('is-dragging');
            if (inner) inner.style.transition = 'none';
            instance.pause();
        }

        function onMove(clientX, clientY) {
            if (!isDragging) return;
            var dx = clientX - startX;
            var dy = clientY - startY;
            lastDeltaX = dx;
            if (!horizontalLock && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
                horizontalLock = true;
            }
            if (horizontalLock && inner) {
                var clamped = Math.max(-95, Math.min(95, dx * 0.6));
                inner.style.transform = 'translateX(' + clamped + 'px)';
            }
        }

        function onEnd() {
            if (!isDragging) return;
            isDragging = false;
            carouselEl.classList.remove('is-dragging');
            var dx = lastDeltaX;
            resetInner();
            if (horizontalLock && Math.abs(dx) > threshold) {
                if (dx < 0) {
                    instance.next();
                } else {
                    instance.prev();
                }
            }
            horizontalLock = false;
            instance.cycle();
        }

        carouselEl.addEventListener('pointerdown', function (e) {
            if (e.pointerType === 'mouse' && e.button !== 0) return;
            onStart(e.clientX, e.clientY, e.target);
        });

        document.addEventListener('pointermove', function (e) {
            if (!isDragging) return;
            onMove(e.clientX, e.clientY);
        });

        document.addEventListener('pointerup', function () {
            onEnd();
        });

        document.addEventListener('pointercancel', function () {
            onEnd();
        });
    });

    // Reusable Video Modal Handler (supports local MP4 & external embed URLs via data-video-type="embed")
    var videoModalEl = document.getElementById('wabilVideoModal');
    if (videoModalEl) {
        var videoContainer = document.getElementById('wabilVideoContainer');
        var videoTitleEl = document.getElementById('wabilVideoModalLabel');
        var videoHintEl = document.getElementById('wabilVideoHint');

        $(document).on('click', '[data-wabil-video]', function () {
            var title = $(this).data('video-title') || 'فيديو تعريفي — منصة وابل';
            var src = $(this).data('video-src') || '';
            var type = ($(this).data('video-type') || 'mp4').toLowerCase();
            var hint = $(this).data('video-hint') || '';

            videoTitleEl.textContent = title;
            videoHintEl.textContent = hint;
            videoContainer.innerHTML = '';

            if (!src) {
                videoContainer.innerHTML =
                    '<div class="d-flex flex-column align-items-center justify-content-center h-100 text-center text-white p-4" style="min-height:340px;background:linear-gradient(135deg,#0f2d5e,#0f9d8a);">' +
                    '<i class="fa fa-video fa-3x mb-3 opacity-75"></i>' +
                    '<h5 class="text-white mb-2">مساحة الفيديو جاهزة للتشغيل</h5>' +
                    '<p class="mb-0 text-white-50" style="max-width:460px;">ضع ملف الفيديو داخل مجلد <code>video/</code> أو عيّن رابط التضمين في خاصية <code>data-video-src</code> مع <code>data-video-type="embed"</code>.</p>' +
                    '</div>';
            } else if (type === 'embed') {
                var iframe = document.createElement('iframe');
                iframe.src = src + (src.indexOf('?') === -1 ? '?autoplay=1' : '&autoplay=1');
                iframe.className = 'w-100 h-100 border-0';
                iframe.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture');
                iframe.setAttribute('allowfullscreen', '');
                videoContainer.appendChild(iframe);
            } else {
                var video = document.createElement('video');
                video.className = 'w-100 h-100';
                video.style.backgroundColor = '#000';
                video.controls = true;
                video.autoplay = true;
                video.playsInline = true;
                video.preload = 'auto';
                video.src = src;

                video.addEventListener('error', function () {
                    videoContainer.innerHTML =
                        '<div class="d-flex flex-column align-items-center justify-content-center h-100 text-center text-white p-4" style="min-height:340px;background:linear-gradient(135deg,#0f2d5e,#0f9d8a);">' +
                        '<i class="fa fa-film fa-3x mb-3 opacity-75"></i>' +
                        '<h5 class="text-white mb-2">تعذّر تشغيل ملف الفيديو داخل المتصفح</h5>' +
                        '<p class="mb-2 text-white-50" style="max-width:480px;">قد يكون الملف غير موجود أو بصيغة QuickTime (.MOV) غير مدعومة بالكامل في المتصفح: <code>' + src + '</code></p>' +
                        '<a href="' + src + '" target="_blank" class="btn btn-light rounded-pill px-4 mt-2 fw-bold text-primary">فتح/تحميل الفيديو مباشرة</a>' +
                        '</div>';
                });

                videoContainer.appendChild(video);
                var playPromise = video.play();
                if (playPromise !== undefined) {
                    playPromise.catch(function () {});
                }
            }

            var modalInstance = bootstrap.Modal.getOrCreateInstance(videoModalEl);
            modalInstance.show();
        });

        videoModalEl.addEventListener('hide.bs.modal', function () {
            if (videoModalEl.contains(document.activeElement)) {
                document.activeElement.blur();
            }
        });

        videoModalEl.addEventListener('hidden.bs.modal', function () {
            videoContainer.innerHTML = '';
        });
    }

    // Contact Form Submission (supports both AJAX JSON and native POST ?sent=1 redirect)
    var contactForm = document.getElementById('wabilContactForm');
    if (contactForm) {
        var successBox = document.getElementById('wabilContactSuccess');
        var errorBox = document.getElementById('wabilContactError');
        if (window.location.search.indexOf('sent=1') !== -1 && successBox) {
            successBox.classList.remove('d-none');
            successBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }

        contactForm.addEventListener('submit', function (e) {
            var endpoint = (contactForm.getAttribute('action') || '').trim();
            var useAjax = contactForm.getAttribute('data-ajax') === 'true' || endpoint.indexOf('/ajax/') !== -1;
            if (!endpoint || !useAjax) {
                return;
            }

            e.preventDefault();
            var keyInput = contactForm.querySelector('input[name="access_key"]');
            if (keyInput && (!keyInput.value || keyInput.value === 'YOUR_ACCESS_KEY_HERE')) {
                if (errorBox) {
                    errorBox.innerHTML = '<i class="fa fa-key ms-2"></i><strong>تبقّت خطوة واحدة:</strong> يرجى وضع رمز <code>access_key</code> الخاص بـ Web3Forms داخل <code>contact.html</code>.';
                    errorBox.classList.remove('d-none');
                    errorBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
                return;
            }
            var submitBtn = document.getElementById('wabilContactSubmit');
            var originalText = submitBtn ? submitBtn.textContent : 'إرسال الطلب';

            if (successBox) successBox.classList.add('d-none');
            if (errorBox) errorBox.classList.add('d-none');

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'جاري الإرسال...';
            }

            var payload = {};
            new FormData(contactForm).forEach(function (value, key) {
                payload[key] = value;
            });

            var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
            var timeoutId = controller ? setTimeout(function () { controller.abort(); }, 15000) : null;

            fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(payload),
                signal: controller ? controller.signal : undefined
            })
                .then(function (response) {
                    return response.text().then(function (text) {
                        var data = null;
                        try { data = JSON.parse(text); } catch (_) {}
                        return { ok: response.ok, status: response.status, data: data, raw: text };
                    });
                })
                .then(function (result) {
                    var isSuccess = result.ok && result.data && result.data.success !== 'false' && result.data.success !== false;
                    if (isSuccess) {
                        if (successBox) {
                            successBox.classList.remove('d-none');
                            successBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        }
                        contactForm.reset();
                    } else {
                        var msg = (result.data && result.data.message) ? result.data.message : ('HTTP ' + result.status);
                        console.error('FormSubmit error:', result);
                        if (errorBox) {
                            if (msg.toLowerCase().indexOf('activat') !== -1 || msg.toLowerCase().indexOf('confirm') !== -1) {
                                errorBox.innerHTML = '<i class="fa fa-envelope ms-2"></i><strong>يتطلب تفعيلًا لمرة واحدة:</strong> يرجى فتح بريد <code>wabil.telemedicine@gmail.com</code> (ومجلد Spam) والضغط على رابط التفعيل من FormSubmit، ثم إعادة الإرسال.';
                            } else {
                                errorBox.innerHTML = '<i class="fa fa-exclamation-circle ms-2"></i><strong>تعذّر الإرسال مؤقتًا.</strong> يرجى المحاولة مرة أخرى أو مراسلتنا عبر <a href="mailto:wabil.telemedicine@gmail.com" class="alert-link">wabil.telemedicine@gmail.com</a>.<br><small class="text-muted" dir="ltr">' + msg + '</small>';
                            }
                            errorBox.classList.remove('d-none');
                            errorBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        }
                    }
                })
                .catch(function (err) {
                    console.error('FormSubmit fetch failed:', err);
                    var errText = (err && err.name === 'AbortError') ? 'Request timed out (15s)' : ((err && err.message) ? err.message : 'Network/CORS error');
                    if (errorBox) {
                        errorBox.innerHTML = '<i class="fa fa-exclamation-circle ms-2"></i><strong>تعذّر الإرسال مؤقتًا.</strong> يرجى المحاولة مرة أخرى أو مراسلتنا عبر <a href="mailto:wabil.telemedicine@gmail.com" class="alert-link">wabil.telemedicine@gmail.com</a>.<br><small class="text-muted" dir="ltr">' + errText + '</small>';
                        errorBox.classList.remove('d-none');
                        errorBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }
                })
                .finally(function () {
                    if (timeoutId) clearTimeout(timeoutId);
                    if (submitBtn) {
                        submitBtn.disabled = false;
                        submitBtn.textContent = originalText;
                    }
                });
        });
    }

})(jQuery);
