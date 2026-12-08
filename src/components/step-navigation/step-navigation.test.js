import { beforeEach, describe, expect, it } from 'vitest';
import loadHtml from '../../../test/load-html';
import StepNavigation from './step-navigation';

const testObj = {};

describe('step navigation', () => {
    beforeEach(async () => {
        await loadHtml('src/components/step-navigation/step-navigation.html');
        testObj.stepNavigationElement = document.querySelector('#stepNav');
    });

    it('should highlight the current link', () => {
        const _window = {
            location: {
                origin: window.location.origin,
                pathname: '/my/target/link'
            }
        };

        testObj.stepNavigationModule = new StepNavigation(testObj.stepNavigationElement, _window);
        testObj.stepNavigationModule.init();

        const targetLink = document.querySelector('#target-link');
        const currentBodyLinks = document.querySelectorAll('.ds_accordion-item__body a.ds_step-navigation__current-link');

        expect(targetLink.classList.contains('ds_step-navigation__current-link')).toBe(true);
        expect(currentBodyLinks.length).toEqual(1);
    });

    it('should use the native window object by default', () => {
        testObj.stepNavigationModule = new StepNavigation(testObj.stepNavigationElement);

        expect(testObj.stepNavigationModule.window).toEqual(window);
    });
});

describe('step navigation with legacy markup', () => {
    beforeEach(async () => {
        await loadHtml('src/components/step-navigation/step-navigation.html');
        testObj.stepNavigationElement = document.querySelector('#stepNavLegacyMarkup');
    });

    it('should transform the markup to the new DETAILS structure', () => {
        const firstStepNavItemTitleHTML = testObj.stepNavigationElement.querySelector('.ds_accordion-item__title').innerHTML;
        const firstStepNavItemIndicatorHTML = testObj.stepNavigationElement.querySelector('.ds_accordion-item__indicator').outerHTML;
        const firstStepNavItemBodyHTML = testObj.stepNavigationElement.querySelector('.ds_accordion-item__body').innerHTML;

        testObj.stepNavigationModule = new StepNavigation(testObj.stepNavigationElement);
        testObj.stepNavigationModule.init();

        const firstStepNavItem = testObj.stepNavigationElement.querySelector('.ds_step-navigation__item');
        const secondStepNavItem = testObj.stepNavigationElement.querySelector('.ds_step-navigation__item:nth-of-type(2)');

        const firstStepNavItemAccordionItem = firstStepNavItem.querySelector('.ds_accordion-item');
        const secondStepNavItemAccordionItem = secondStepNavItem.querySelector('.ds_accordion-item');
        const firstStepNavItemHeader = firstStepNavItem.querySelector('.ds_accordion-item__header');
        const firstStepNavItemBody = firstStepNavItem.querySelector('.ds_accordion-item__body');
        const firstStepNavItemCount = firstStepNavItem.parentElement.querySelector('.ds_step-navigation__count');
        const control = firstStepNavItem.querySelector('.ds_accordion-item__control');
        const label = firstStepNavItem.querySelector('.ds_accordion-item__label');

        // step nav accordion items are new DETAILS
        expect(firstStepNavItemAccordionItem.nodeName).toEqual('DETAILS');

        // step nav accordion headers are now SUMMARY
        expect(firstStepNavItemHeader.nodeName).toEqual('SUMMARY');

        // step nav accordion headers' content is old accordion-item__title content
        expect(firstStepNavItemHeader.innerHTML).toEqual(firstStepNavItemTitleHTML + firstStepNavItemIndicatorHTML);

        // step nav accordion body content is old accordion-item__body content
        expect(firstStepNavItemBody.innerHTML).toEqual(firstStepNavItemBodyHTML);

        expect(firstStepNavItemCount.innerHTML).toEqual('1');
        function getCountHTML(stepNavItem) {
            return stepNavItem.querySelector('.ds_step-navigation__count').innerHTML;
        }

        // check conversion of 'count' content
        expect(getCountHTML(testObj.stepNavigationElement.querySelector('.ds_step-navigation__item:nth-of-type(1)'))).toEqual('1');
        expect(getCountHTML(testObj.stepNavigationElement.querySelector('.ds_step-navigation__item:nth-of-type(2)'))).toEqual('and');
        expect(getCountHTML(testObj.stepNavigationElement.querySelector('.ds_step-navigation__item:nth-of-type(3)'))).toEqual('2');
        expect(getCountHTML(testObj.stepNavigationElement.querySelector('.ds_step-navigation__item:nth-of-type(4)'))).toEqual('or');
        expect(getCountHTML(testObj.stepNavigationElement.querySelector('.ds_step-navigation__item:nth-of-type(5)'))).toEqual('3');

        // step nav accordion control is removed
        expect(control).toBeNull();

        // step nav accordion label is removed
        expect(label).toBeNull();

        // open state is preserved
        expect(firstStepNavItemAccordionItem.open).toEqual(true);
        expect(secondStepNavItemAccordionItem.open).toEqual(false);
    });

    describe('invalid legacy markup should abort the fallback', () => {
        it('no body', () => {
            const firstBody = testObj.stepNavigationElement.querySelector('.ds_accordion-item__body');

            firstBody.parentNode.removeChild(firstBody);
            testObj.stepNavigationModule = new StepNavigation(testObj.stepNavigationElement);
            testObj.stepNavigationModule.init();
        });

        it('no title', () => {
            const firstTitle = testObj.stepNavigationElement.querySelector('.ds_accordion-item__title');

            firstTitle.parentNode.removeChild(firstTitle);
            testObj.stepNavigationModule = new StepNavigation(testObj.stepNavigationElement);
            testObj.stepNavigationModule.init();
        });

        it('no control', () => {
            const firstControl = testObj.stepNavigationElement.querySelector('.ds_accordion-item__control');

            firstControl.parentNode.removeChild(firstControl);
            testObj.stepNavigationModule = new StepNavigation(testObj.stepNavigationElement);
            testObj.stepNavigationModule.init();
        });
    });
});
