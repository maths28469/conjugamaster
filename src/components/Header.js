// components/Header.js
import React, { useContext, useState } from 'react';
import { ThemeContext } from '../contexts/ThemeContext';

function Header({ navigateTo, currentScreen }) {
    const { isDarkMode, toggleTheme } = useContext(ThemeContext);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    // Fonction pour basculer l'état du menu mobile
    const toggleMobileMenu = () => {
        setMobileMenuOpen(!mobileMenuOpen);
    };

    // Fonction pour naviguer et fermer le menu mobile
    const handleNavigation = (screen) => {
        navigateTo(screen);
        setMobileMenuOpen(false);
    };

    return (
        <div className={mobileMenuOpen ? 'mobile-menu-open' : ''}>
            <header className="app-header">
                <h1 onClick={() => handleNavigation('home')}>ConjugaMaster</h1>

                {/* Bouton de thème (visible sur tous les écrans) */}
                <button
                    className="theme-toggle"
                    onClick={toggleTheme}
                    title={isDarkMode ? "Passer au mode clair" : "Passer au mode sombre"}
                >
                    {isDarkMode ? '☀️' : '🌙'}
                </button>

                {/* Bouton du menu mobile (visible uniquement sur écrans petits) */}
                <button
                    className="mobile-menu-button"
                    onClick={toggleMobileMenu}
                    aria-label="Menu"
                >
                    {mobileMenuOpen ? '✕' : '☰'}
                </button>

                <nav>
                    <ul>
                        <li className={currentScreen === 'home' ? 'active' : ''}>
                            <button onClick={() => handleNavigation('home')}>Accueil</button>
                        </li>
                        <li className={currentScreen === 'select' || currentScreen === 'exercise' ? 'active' : ''}>
                            <button onClick={() => handleNavigation('select')}>Exercices</button>
                        </li>
                        <li className={currentScreen === 'progress' ? 'active' : ''}>
                            <button onClick={() => handleNavigation('progress')}>Progrès</button>
                        </li>
                        <li className={currentScreen === 'advanced' ? 'active' : ''}>
                            <button onClick={() => handleNavigation('advanced')}>Avancé</button>
                        </li>
                    </ul>
                </nav>
            </header>
        </div>
    );
}

export default Header;