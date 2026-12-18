import React from 'react';
import { createRoot } from 'react-dom/client';
import { FW } from './fivewins';

createRoot(document.getElementById('root')!).render(
  <FW.Today initial={[]} date="Sat 19" onChange={console.log} />,
);
