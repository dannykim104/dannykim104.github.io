/* Click-to-expand behaviour for the portfolio.
   1. Email preview card -> lightbox with the full email.
   2. Carousel images (Fotorama) -> click opens Fotorama fullscreen. */
(function ($) {

	/* ---------- 1. Email preview lightbox ---------- */
	var $modal = null, $frame = null, $lastTrigger = null;

	function buildModal() {
		$modal = $(
			'<div class="email-modal" role="dialog" aria-modal="true" aria-label="Full email preview">' +
				'<div class="email-modal__panel">' +
					'<div class="email-modal__bar">' +
						'<span class="email-modal__title"></span>' +
						'<button type="button" class="email-modal__close" aria-label="Close preview">&times;</button>' +
					'</div>' +
					'<iframe class="email-modal__frame" title="Full email"></iframe>' +
				'</div>' +
			'</div>'
		).appendTo('body');
		$frame = $modal.find('.email-modal__frame');

		$modal.on('click', function (e) {
			if ($(e.target).is('.email-modal, .email-modal__close')) closeModal();
		});

		// Once someone clicks inside the email, key presses go to the email, not the page.
		// Forward Esc from inside the frame so it still closes the pop-up.
		$frame.on('load', function () {
			try {
				$(this.contentWindow.document).on('keydown', function (e) {
					if (e.key === 'Escape') closeModal();
				});
			} catch (err) { /* cross-origin or file:// - the page-level handler still works */ }
		});
	}

	function openModal($trigger) {
		if (!$modal) buildModal();
		$lastTrigger = $trigger;
		$modal.find('.email-modal__title').text($trigger.data('title') || '');
		$frame.attr('src', $trigger.data('src'));
		$modal.addClass('is-open');
		$('body').addClass('email-modal-open');
		$modal.find('.email-modal__close').trigger('focus');
	}

	function closeModal() {
		if (!$modal) return;
		$modal.removeClass('is-open');
		$('body').removeClass('email-modal-open');
		$frame.attr('src', 'about:blank');
		if ($lastTrigger) $lastTrigger.trigger('focus');
	}

	$(document).on('click', '.email-expand__trigger', function () {
		openModal($(this));
	});

	$(document).on('keydown', function (e) {
		if (e.key === 'Escape' && $modal && $modal.hasClass('is-open')) closeModal();
	});

	/* ---------- 2. Carousel: click an image to expand it ---------- */
	$(function () {
		var $fotos = $('.foto-slider .fotorama');
		$fotos.each(function () {
			var $f = $(this), startX = 0, startY = 0;

			$f.on('mousedown touchstart', '.fotorama__stage', function (e) {
				var p = (e.originalEvent.touches ? e.originalEvent.touches[0] : e);
				startX = p.pageX; startY = p.pageY;
			});

			$f.on('click', '.fotorama__stage__frame.fotorama__active .fotorama__img', function (e) {
				var api = $f.data('fotorama');
				if (!api || api.fullScreen) return;
				// ignore swipes / drags
				if (Math.abs(e.pageX - startX) > 6 || Math.abs(e.pageY - startY) > 6) return;
				api.requestFullScreen();
			});
		});
	});

})(jQuery);
