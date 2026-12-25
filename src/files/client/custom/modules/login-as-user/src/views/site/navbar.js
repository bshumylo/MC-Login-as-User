define(['views/site/navbar', 'login-as-user:helpers/impersonation'], (Dep, impersonation) => {

    return class extends Dep {

        setup() {
            super.setup();

            impersonation.removeLegacyCookie();
        }

        setupMenu() {
            super.setupMenu();

            if (!impersonation.getState(this.getHelper())) {
                return;
            }

            const item = (this.menuDataList || []).find(item => item.name === 'logout');

            if (item) {
                item.label = this.translate('Return to My Account', 'labels');
            }
        }

        afterRender() {
            super.afterRender();

            this.renderBanner();
        }

        onRemove() {
            this.removeBanner();

            super.onRemove();
        }

        removeBanner() {
            document.querySelectorAll('.login-as-user-banner').forEach(element => element.remove());
        }

        renderBanner() {
            this.removeBanner();

            const state = impersonation.getState(this.getHelper());

            if (!state) {
                return;
            }

            const banner = document.createElement('div');

            // Layout and position: client/custom/modules/login-as-user/css/login-as-user.css.
            banner.className = 'login-as-user-banner alert alert-danger';
            banner.setAttribute('role', 'status');

            const text = document.createElement('span');

            text.className = 'login-as-user-banner-text';
            text.textContent = this.translate('actingAs', 'labels')
                .replace('{name}', this.getUser().get('name') || this.getUser().get('userName') || '');
            // On a phone the text can be cut to one line. The tooltip shows all of it.
            text.title = text.textContent;

            const button = document.createElement('button');

            button.type = 'button';
            button.className = 'btn btn-default btn-xs';
            button.textContent = this.translate('Return to My Account', 'labels');

            button.addEventListener('click', () => {
                button.disabled = true;

                impersonation.stopAndReload(this.getHelper())
                    // EspoCRM shows the error. Let the administrator try again.
                    .catch(() => button.disabled = false);
            });

            banner.append(text, button);
            // First in the page: on a phone the banner is a strip above the navbar.
            document.body.prepend(banner);
        }
    };
});
