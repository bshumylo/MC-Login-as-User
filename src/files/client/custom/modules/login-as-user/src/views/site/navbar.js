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
            document.body.classList.remove('login-as-user-active');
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

            const name = this.getUser().get('name') || this.getUser().get('userName') || '';
            const text = document.createElement('span');

            text.className = 'login-as-user-banner-text';
            // A function, so that "$" characters in the name are not read as replacement patterns.
            text.textContent = this.translate('actingAs', 'labels').replace('{name}', () => name);
            // A long name can be cut to one line. The tooltip shows the full text on a computer.
            text.title = text.textContent;

            const returnLabel = this.translate('Return to My Account', 'labels');
            const button = document.createElement('button');

            button.type = 'button';
            button.className = 'btn btn-default btn-sm';
            button.textContent = this.translate('loginAsUserReturn', 'labels');
            // The short label is on the button. Screen readers and the tooltip get the full one.
            button.title = returnLabel;
            button.setAttribute('aria-label', returnLabel);

            button.addEventListener('click', () => {
                button.disabled = true;

                impersonation.stopAndReload(this.getHelper())
                    // EspoCRM shows the error. Let the administrator try again.
                    .catch(() => button.disabled = false);
            });

            banner.append(text, button);
            document.body.prepend(banner);
            // The CSS uses this class to keep space for the banner on a phone.
            document.body.classList.add('login-as-user-active');
        }
    };
});
