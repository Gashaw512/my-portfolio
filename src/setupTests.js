// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom';

window.scrollTo = jest.fn();

jest.mock("@vercel/analytics/react", () => ({
  Analytics: jest.fn(() => null)
}), { virtual: true });
