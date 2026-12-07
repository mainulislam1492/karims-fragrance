'use client';
export default function PrintButton() { return <button className="btn-gold print:hidden" onClick={() => window.print()}>Print or save as PDF</button>; }
