import React from 'react';
import Home from './Home';

/**
 * Tamil home page. Renders the shared Home component with props from the backend (lang is set to 'ta').
 */
export default function HomeTamil(props) {
    return <Home {...props} />;
}
