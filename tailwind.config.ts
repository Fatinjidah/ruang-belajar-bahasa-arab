import type { Config } from 'tailwindcss';
export default { content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'], theme: { extend: { colors: { lagoon: '#087e70', sand: '#ffce70' } } }, plugins: [] } satisfies Config;
