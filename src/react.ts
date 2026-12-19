// The design system ships its own React 18 as window globals; the app reuses it.
import type * as ReactTypes from 'react';
import type * as ReactDOMClient from 'react-dom/client';

declare global {
  interface Window {
    React: typeof ReactTypes;
    ReactDOM: typeof ReactDOMClient;
  }
}

const R = window.React;
export default R;
export const createRoot = window.ReactDOM.createRoot;
export const { useState, useEffect, useMemo, useRef, useCallback, useReducer, useLayoutEffect, useId } = R;
