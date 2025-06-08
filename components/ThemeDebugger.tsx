// filepath: components/ThemeDebugger.tsx
"use client"

import React, { useEffect } from 'react';
import { useTheme } from 'next-themes';

const ThemeDebugger = () => {
  const { theme, systemTheme, resolvedTheme, setTheme } = useTheme();

  useEffect(() => {
    console.log('--- ThemeDebugger ---');
    console.log('Timestamp:', new Date().toLocaleTimeString());
    console.log('Current `theme` prop:', theme);
    console.log('Detected `systemTheme` (dark/light):', systemTheme);
    console.log('`resolvedTheme` (actual applied theme):', resolvedTheme);
    console.log('HTML class on mount/update:', document.documentElement.className);
    console.log('---------------------');
  }, [theme, systemTheme, resolvedTheme]); // Rerun if these change

  // Optional: Add a button to manually try setting the theme
  // const forceSetDark = () => setTheme('dark');
  // const forceSetLight = () => setTheme('light');
  // const forceSetSystem = () => setTheme('system');

  return (
    <div style={{ position: 'fixed', bottom: '10px', left: '10px', background: 'lightgray', padding: '10px', zIndex: 9999, border: '1px solid black' }}>
      <p>Debugger Active</p>
      <p>Theme: {theme}</p>
      <p>System: {systemTheme}</p>
      <p>Resolved: {resolvedTheme}</p>
      {/* <button onClick={forceSetDark}>Set Dark</button>
      <button onClick={forceSetLight}>Set Light</button>
      <button onClick={forceSetSystem}>Set System</button> */}
    </div>
  );
};

export default ThemeDebugger;