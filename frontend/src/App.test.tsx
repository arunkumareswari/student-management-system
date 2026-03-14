import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

const TestPage = () => {
    return <div style={{ padding: '20px' }}>
        <h1>Test Page - If you see this, React is working!</h1>
        <p>Current URL: {window.location.href}</p>
    </div>;
};

const App: React.FC = () => {
    return (
        <BrowserRouter>
            <Toaster position="top-right" />
            <Routes>
                <Route path="*" element={<TestPage />} />
            </Routes>
        </BrowserRouter>
    );
};

export default App;
