'use strict';

import DSComponent from "../../base/component/component";

/**
 * Step navigation component
 *
 * @class StepNavigation
 * @extends DSComponent
 * @property {HTMLElement} container - the step navigation container element
 * @property {Window} window - the window object
 */
class StepNavigation extends DSComponent {
    private container: HTMLElement;
    private window: Window;

    /**
     * Creates a step navigation component
     *
     * @param {HTMLElement} container - the step navigation container element
     * @param _window - the window object
     */
    constructor(container: HTMLElement, _window = window) {
        super(container);
        this.container = container;
        this.window = _window;
    }

    /**
     * Initialise step navigation
     * - adds current link class to link matching current URL
     *
     * @returns {void}
     */
    init(): void {
        const links = this.container.querySelectorAll('.ds_accordion-item__body a') as NodeListOf<HTMLAnchorElement>;

        links.forEach((link: HTMLAnchorElement) => {
            if (link.href === this.window.location.origin + this.window.location.pathname) {
                link.classList.add('ds_step-navigation__current-link');
            }
        });

        const steps = Array.from(this.container.querySelectorAll('.ds_step-navigation__list > li.ds_accordion-item')) as HTMLElement[];
        steps.forEach(step => {
            this.doFallback(step);
        });

        this.isInitialised = true;
    }

    doFallback(step: HTMLElement): void {
        // transform step to new structure
        const body = step.querySelector('.ds_accordion-item__body');
        const title = step.querySelector('.ds_accordion-item__title');
        const control = step.querySelector('.ds_accordion-item__control') as HTMLInputElement;
        const count = step.querySelector('.ds_step-navigation__count');

        if (!body || !title || !control || !count) {
            return;
        }

        const details = document.createElement('details');
        const summary = document.createElement('summary');
        const li = document.createElement('li');

        summary.innerHTML = title.innerHTML + step.querySelector('.ds_accordion-item__indicator')?.outerHTML;

        details.classList.add('ds_accordion-item');
        summary.classList.add('ds_accordion-item__header');
        li.classList.add('ds_step-navigation__item')

        const stepTextMatch = count.textContent.match(/and|or|\d+/);
        if (stepTextMatch) {
            count.textContent = stepTextMatch[0];

            if (count.textContent === 'and') {
                li.classList.add('ds_step-navigation__and');
            } else if (count.textContent === 'or') {
                li.classList.add('ds_step-navigation__or');
            }
        }

        if (control.checked) details.setAttribute('open', '');

        details.appendChild(summary);
        details.appendChild(body);

        li.appendChild(count);
        li.appendChild(details);

        step.replaceWith(li);
    }
}

export default StepNavigation;
