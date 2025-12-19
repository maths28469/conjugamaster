// contexts/ThemeContext.js
import React, { createContext, useState, useEffect } from 'react';

// Création du contexte
export const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
    // Vérifie si le thème sombre est stocké ou si l'utilisateur préfère le thème sombre
    const prefersDarkScheme = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const storedTheme = localStorage.getItem('theme');

    // Initialise le thème
    const [isDarkMode, setIsDarkMode] = useState(
        storedTheme
            ? storedTheme === 'dark'
            : prefersDarkScheme
    );

    // Met à jour le thème dans le DOM et le stockage local
    useEffect(() => {
        // Ajoute ou supprime la classe dark-theme sur le body
        if (isDarkMode) {
            document.body.classList.add('dark-theme');
        } else {
            document.body.classList.remove('dark-theme');
        }

        // Sauvegarde la préférence dans le localStorage
        localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');

        // Log pour le débogage
        console.log("Theme changed:", isDarkMode ? 'dark' : 'light');
    }, [isDarkMode]);

    // Fonction pour basculer le thème
    const toggleTheme = () => {
        setIsDarkMode(prevMode => !prevMode);
    };

    return (
        <ThemeContext.Provider value={{ isDarkMode, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
};

export default ThemeContext;