import React from 'react';
import Home from './Home';

/**
 * Sinhala home page. Renders the shared Home component with props from the backend (lang is set to 'si').
 */
export default function HomeSinhala(props) {
    return <Home {...props} />;
}
