(() => {
    document.querySelectorAll('[data-rizal-media]').forEach(field => {
        const input = field.querySelector('input');
        const preview = field.querySelector('[data-rizal-preview]');
        const remove = field.querySelector('[data-rizal-remove]');
        const frame = wp.media({
            title: 'Pilih gambar',
            library: { type: 'image' },
            multiple: false,
        });

        frame.on('select', () => {
            const attachment = frame.state().get('selection').first().toJSON();
            const image = document.createElement('img');
            image.src = attachment.sizes?.thumbnail?.url || attachment.url;
            image.alt = attachment.alt || '';
            image.width = 150;
            input.value = attachment.id;
            preview.replaceChildren(image);
            remove.hidden = false;
        });

        field.querySelector('[data-rizal-select]').addEventListener('click', () => frame.open());
        remove.addEventListener('click', () => {
            input.value = '0';
            preview.replaceChildren();
            remove.hidden = true;
            field.querySelector('[data-rizal-select]').focus();
        });
    });
})();
