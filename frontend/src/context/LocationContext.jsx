import React, { createContext, useState, useContext, useEffect } from 'react';

const LocationContext = createContext();

export const LocationProvider = ({ children }) => {
    // Initialize from localStorage or default to empty string (which means "All Cities" or user must select)
    const [userCity, setUserCity] = useState(() => {
        return localStorage.getItem('userCity') || '';
    });

    // Update localStorage whenever userCity changes
    useEffect(() => {
        if (userCity) {
            localStorage.setItem('userCity', userCity);
        } else {
            localStorage.removeItem('userCity');
        }
    }, [userCity]);

    const changeCity = (newCity) => {
        setUserCity(newCity);
    };

    return (
        <LocationContext.Provider value={{ userCity, changeCity }}>
            {children}
        </LocationContext.Provider>
    );
};

export const useLocationContext = () => {
    return useContext(LocationContext);
};
