// components/AdvancedLearningFeatures.js
import React, { useState, useEffect, useCallback } from 'react';

function AdvancedLearningFeatures({
    userProgress,
    verbDatabase,
    selectedVerbs,
    setSelectedVerbs,
    selectedTenses,
    setSelectedTenses,
    navigateTo,
    setQuestionCount
}) {
    const [activeFeature, setActiveFeature] = useState('menu'); // menu, revision, flashcards, smartSuggestions
    const [flashcardMode, setFlashcardMode] = useState({
        verbGroup: 'all',
        tenseGroup: 'indicative',
        difficulty: 'mixed'
    });
    const [currentCard, setCurrentCard] = useState(0);
    const [isFlipped, setIsFlipped] = useState(false);
    const [flashcards, setFlashcards] = useState([]);
    const [selectedSuggestion, setSelectedSuggestion] = useState(null);
    const [customQuestionCount, setCustomQuestionCount] = useState(10);

    // Données pour les suggestions intelligentes
    const smartSuggestions = [
        {
            id: 'weak-verbs',
            title: 'Vos verbes difficiles',
            description: 'Exercice personnalisé basé sur vos verbes les moins maîtrisés',
            icon: '📊',
            level: 'Personnalisé',
            questionCount: 15,
            verbs: getDifficultVerbs(userProgress, 5),
            tenses: ['present', 'preterite', 'future']
        },
        {
            id: 'weak-tenses',
            title: 'Temps verbaux à améliorer',
            description: 'Concentration sur les temps verbaux que vous trouvez difficiles',
            icon: '⏰',
            level: 'Intermédiaire',
            questionCount: 12,
            verbs: ['hablar', 'comer', 'vivir', 'ir', 'ser'],
            tenses: getDifficultTenses(userProgress, 3)
        },
        {
            id: 'irregular-verbs',
            title: 'Verbes irréguliers courants',
            description: 'Pratiquez les verbes irréguliers les plus utilisés en espagnol',
            icon: '🔄',
            level: 'Avancé',
            questionCount: 20,
            verbs: ['ser', 'estar', 'ir', 'hacer', 'tener', 'poder', 'decir', 'venir'],
            tenses: ['present', 'preterite', 'imperfect']
        },
        {
            id: 'subjunctive',
            title: 'Maîtriser le subjonctif',
            description: 'Exercices ciblés sur le mode subjonctif espagnol',
            icon: '🎯',
            level: 'Avancé',
            questionCount: 15,
            verbs: ['hablar', 'comer', 'vivir', 'ser', 'estar', 'tener', 'hacer', 'ir'],
            tenses: ['presentSubjunctive', 'imperfectSubjunctive', 'perfectSubjunctive']
        },
        {
            id: 'daily-mix',
            title: 'Mix quotidien',
            description: 'Un mélange équilibré pour votre pratique quotidienne',
            icon: '🔄',
            level: 'Mixte',
            questionCount: 10,
            verbs: ['hablar', 'comer', 'vivir', 'ser', 'estar', 'ir', 'tener', 'hacer'],
            tenses: ['present', 'preterite', 'future', 'presentSubjunctive']
        }
    ];

    // Récupérer les verbes difficiles pour l'utilisateur
    function getDifficultVerbs(userProgress, count = 5) {
        const difficultVerbs = Object.entries(userProgress)
            .filter(([_, data]) => data.attempts >= 5)
            .sort(([_, dataA], [__, dataB]) => {
                const accuracyA = dataA.correct / dataA.attempts;
                const accuracyB = dataB.correct / dataB.attempts;
                return accuracyA - accuracyB;
            })
            .slice(0, count)
            .map(([verb, _]) => verb);

        // Si pas assez de verbes difficiles, ajouter quelques verbes courants
        if (difficultVerbs.length < count) {
            const commonVerbs = ['hablar', 'comer', 'vivir', 'ser', 'estar', 'ir', 'tener', 'hacer'];

            for (const verb of commonVerbs) {
                if (!difficultVerbs.includes(verb) && difficultVerbs.length < count) {
                    difficultVerbs.push(verb);
                }
            }
        }

        return difficultVerbs;
    }

    // Récupérer les temps difficiles pour l'utilisateur
    function getDifficultTenses(userProgress, count = 3) {
        const tenseStats = {};

        Object.values(userProgress).forEach(verbData => {
            Object.entries(verbData.tenses || {}).forEach(([tense, data]) => {
                if (!tenseStats[tense]) {
                    tenseStats[tense] = { attempts: 0, correct: 0 };
                }
                tenseStats[tense].attempts += data.attempts;
                tenseStats[tense].correct += data.correct;
            });
        });

        const difficultTenses = Object.entries(tenseStats)
            .filter(([_, data]) => data.attempts >= 5)
            .sort(([_, dataA], [__, dataB]) => {
                const accuracyA = dataA.correct / dataA.attempts;
                const accuracyB = dataB.correct / dataB.attempts;
                return accuracyA - accuracyB;
            })
            .slice(0, count)
            .map(([tense, _]) => tense);

        // Si pas assez de temps difficiles, ajouter des temps courants
        if (difficultTenses.length < count) {
            const commonTenses = ['present', 'preterite', 'future', 'presentSubjunctive'];

            for (const tense of commonTenses) {
                if (!difficultTenses.includes(tense) && difficultTenses.length < count) {
                    difficultTenses.push(tense);
                }
            }
        }

        return difficultTenses;
    }

    // Fonction pour générer des flashcards - définie comme useCallback pour éviter des re-rendus inutiles
    const generateFlashcards = useCallback(() => {
        const cards = [];
        const { verbGroup, tenseGroup } = flashcardMode;

        // Filtrer les verbes selon le groupe
        const filteredVerbs = verbDatabase.filter(verb => {
            if (verbGroup === 'all') return true;
            if (verbGroup === 'regular') return verb.type === 'regular';
            if (verbGroup === 'irregular') return verb.type === 'irregular';
            if (verbGroup === 'ar') return verb.group === 'ar';
            if (verbGroup === 'er') return verb.group === 'er';
            if (verbGroup === 'ir') return verb.group === 'ir';
            return true;
        });

        // Sélectionner les temps selon le groupe
        let tenses = [];
        if (tenseGroup === 'indicative') {
            tenses = ['present', 'imperfect', 'preterite', 'future', 'conditional', 'presentPerfect'];
        } else if (tenseGroup === 'subjunctive') {
            tenses = ['presentSubjunctive', 'imperfectSubjunctive', 'perfectSubjunctive'];
        } else if (tenseGroup === 'imperative') {
            tenses = ['imperative'];
        } else if (tenseGroup === 'all') {
            tenses = [
                'present', 'imperfect', 'preterite', 'future', 'conditional', 'presentPerfect',
                'presentSubjunctive', 'imperfectSubjunctive', 'perfectSubjunctive', 'imperative'
            ];
        }

        // Générer les cartes
        filteredVerbs.forEach(verb => {
            tenses.forEach(tense => {
                // Déterminer le mode correct
                let mode;
                if (tense.includes('Subjunctive')) {
                    mode = 'subjunctive';
                } else if (tense === 'imperative') {
                    mode = 'imperative';
                } else {
                    mode = 'indicative';
                }

                // Vérifier si le verbe a des conjugaisons pour ce mode et ce temps
                if (verb.conjugations && verb.conjugations[mode] && verb.conjugations[mode][tense]) {
                    // Pour chaque sujet
                    Object.entries(verb.conjugations[mode][tense] || {}).forEach(([subject, conjugation]) => {
                        cards.push({
                            verb: verb.infinitive,
                            tense,
                            subject,
                            subjectText: getSubjectText(subject),
                            conjugation,
                            translation: verb.translation
                        });
                    });
                }
            });
        });

        // Mélanger les cartes
        const shuffledCards = [...cards];
        for (let i = shuffledCards.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffledCards[i], shuffledCards[j]] = [shuffledCards[j], shuffledCards[i]];
        }

        // Limiter le nombre de cartes à 50 maximum pour éviter les problèmes de performance
        setFlashcards(shuffledCards.slice(0, 50));
        setCurrentCard(0);
        setIsFlipped(false);
    }, [flashcardMode, verbDatabase]);

    // Générer des flashcards basées sur les paramètres
    useEffect(() => {
        if (activeFeature === 'flashcards') {
            generateFlashcards();
        }
    }, [activeFeature, generateFlashcards]);

    // Convertir l'ID du sujet en texte lisible
    const getSubjectText = (subject) => {
        const subjects = {
            yo: "yo",
            tu: "tú",
            el: "él/ella/usted",
            nosotros: "nosotros",
            vosotros: "vosotros",
            ellos: "ellos/ellas/ustedes"
        };
        return subjects[subject] || subject;
    };

    // Convertir l'ID du temps en description complète
    const getTenseDescription = (tenseId) => {
        const tenseDescriptions = {
            present: "Présent de l'indicatif",
            imperfect: "Imparfait de l'indicatif",
            preterite: "Passé simple",
            future: "Futur simple",
            conditional: "Conditionnel présent",
            presentPerfect: "Passé composé",
            presentSubjunctive: "Présent du subjonctif",
            imperfectSubjunctive: "Imparfait du subjonctif",
            perfectSubjunctive: "Passé du subjonctif",
            imperative: "Impératif"
        };
        return tenseDescriptions[tenseId] || tenseId;
    };

    // Naviguer vers les exercices avec les paramètres sélectionnés
    const startExerciseWithSuggestion = () => {
        if (!selectedSuggestion) return;

        const suggestion = smartSuggestions.find(s => s.id === selectedSuggestion);
        if (suggestion) {
            setSelectedVerbs(suggestion.verbs);
            setSelectedTenses(suggestion.tenses);
            setQuestionCount(customQuestionCount || suggestion.questionCount);
            navigateTo('exercise');
        }
    };

    // Basculer la carte flashcard
    const flipCard = () => {
        setIsFlipped(!isFlipped);
    };

    // Carte précédente
    const prevCard = () => {
        if (currentCard > 0) {
            setCurrentCard(currentCard - 1);
            setIsFlipped(false);
        }
    };

    // Carte suivante
    const nextCard = () => {
        if (currentCard < flashcards.length - 1) {
            setCurrentCard(currentCard + 1);
            setIsFlipped(false);
        }
    };

    // Réinitialiser et mélanger les cartes
    const resetCards = () => {
        // Mélanger les cartes
        const shuffled = [...flashcards];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        setFlashcards(shuffled);
        setCurrentCard(0);
        setIsFlipped(false);
    };

    // Sélectionner une suggestion
    const selectSuggestion = (id) => {
        setSelectedSuggestion(id);
    };

    // Composant pour l'écran du menu principal
    const renderMainMenu = () => (
        <div className="advanced-features-menu">
            <h2>Fonctionnalités d'apprentissage avancées</h2>
            <p>Sélectionnez une fonctionnalité pour améliorer votre apprentissage de la conjugaison espagnole.</p>

            <div className="features-grid">
                <div className="feature-card" onClick={() => setActiveFeature('revision')}>
                    <div className="feature-icon">📝</div>
                    <h3>Révision ciblée</h3>
                    <p>Concentrez-vous sur les verbes et temps que vous trouvez difficiles.</p>
                </div>

                <div className="feature-card" onClick={() => setActiveFeature('flashcards')}>
                    <div className="feature-icon">🔄</div>
                    <h3>Cartes mémoire</h3>
                    <p>Révisez les conjugaisons avec des cartes interactives.</p>
                </div>

                <div className="feature-card" onClick={() => setActiveFeature('smartSuggestions')}>
                    <div className="feature-icon">💡</div>
                    <h3>Suggestions intelligentes</h3>
                    <p>Exercices personnalisés basés sur votre niveau et vos besoins.</p>
                </div>
            </div>

            <button className="back-button" onClick={() => navigateTo('home')}>
                Retour à l'accueil
            </button>
        </div>
    );

    // Composant pour le mode révision ciblée
    const renderRevisionMode = () => {
        // Obtenir les verbes difficiles
        const difficultVerbs = getDifficultVerbs(userProgress, 10);

        // Obtenir les temps difficiles
        const difficultTenses = getDifficultTenses(userProgress, 5);

        return (
            <div className="revision-mode">
                <div className="revision-header">
                    <h2>Révision ciblée</h2>
                    <p>Concentrez-vous sur les éléments que vous trouvez difficiles.</p>
                </div>

                <div className="revision-sections">
                    <div className="revision-section">
                        <h3>Verbes à réviser</h3>
                        {difficultVerbs.length > 0 ? (
                            <div className="revision-items">
                                {difficultVerbs.map(verb => {
                                    const verbData = userProgress[verb];
                                    const accuracy = verbData ?
                                        ((verbData.correct / verbData.attempts) * 100).toFixed(1) : 0;

                                    return (
                                        <label key={verb} className="revision-item">
                                            <input
                                                type="checkbox"
                                                checked={selectedVerbs.includes(verb)}
                                                onChange={() => {
                                                    if (selectedVerbs.includes(verb)) {
                                                        setSelectedVerbs(selectedVerbs.filter(v => v !== verb));
                                                    } else {
                                                        setSelectedVerbs([...selectedVerbs, verb]);
                                                    }
                                                }}
                                            />
                                            <span className="item-name">{verb}</span>
                                            <span className="item-accuracy">{accuracy}% correctes</span>
                                        </label>
                                    );
                                })}
                            </div>
                        ) : (
                            <p className="no-data">Pas encore assez de données pour faire des recommandations.</p>
                        )}
                    </div>

                    <div className="revision-section">
                        <h3>Temps verbaux à réviser</h3>
                        {difficultTenses.length > 0 ? (
                            <div className="revision-items">
                                {difficultTenses.map(tense => {
                                    // Calculer la précision pour ce temps verbal
                                    let totalAttempts = 0;
                                    let totalCorrect = 0;

                                    Object.values(userProgress).forEach(verbData => {
                                        if (verbData.tenses && verbData.tenses[tense]) {
                                            totalAttempts += verbData.tenses[tense].attempts;
                                            totalCorrect += verbData.tenses[tense].correct;
                                        }
                                    });

                                    const accuracy = totalAttempts > 0 ?
                                        ((totalCorrect / totalAttempts) * 100).toFixed(1) : 0;

                                    return (
                                        <label key={tense} className="revision-item">
                                            <input
                                                type="checkbox"
                                                checked={selectedTenses.includes(tense)}
                                                onChange={() => {
                                                    if (selectedTenses.includes(tense)) {
                                                        setSelectedTenses(selectedTenses.filter(t => t !== tense));
                                                    } else {
                                                        setSelectedTenses([...selectedTenses, tense]);
                                                    }
                                                }}
                                            />
                                            <span className="item-name">{getTenseDescription(tense)}</span>
                                            <span className="item-accuracy">{accuracy}% correctes</span>
                                        </label>
                                    );
                                })}
                            </div>
                        ) : (
                            <p className="no-data">Pas encore assez de données pour faire des recommandations.</p>
                        )}
                    </div>
                </div>

                {(difficultVerbs.length === 0 && difficultTenses.length === 0) && (
                    <div className="no-data-message">
                        <p>Vous n'avez pas encore fait assez d'exercices pour obtenir des recommandations personnalisées.</p>
                        <p>Continuez à pratiquer pour voir apparaître des suggestions ici.</p>
                    </div>
                )}

                <div className="revision-actions">
                    <button className="secondary-button" onClick={() => setActiveFeature('menu')}>
                        Retour
                    </button>
                    <button
                        className="primary-button"
                        onClick={() => navigateTo('exercise')}
                        disabled={selectedVerbs.length === 0 || selectedTenses.length === 0}
                    >
                        Commencer l'exercice
                    </button>
                </div>
            </div>
        );
    };

    // Composant pour le mode cartes mémoire
    const renderFlashcardMode = () => {
        return (
            <div className="flashcards-mode">
                <div className="flashcards-intro">
                    <h2>Cartes mémoire</h2>
                    <p>Révisez les conjugaisons espagnoles avec des cartes interactives.</p>
                </div>

                {flashcards.length === 0 ? (
                    <>
                        <div className="flashcards-selectors">
                            <div className="selector-group">
                                <label>Groupe de verbes</label>
                                <select
                                    className="flashcard-select"
                                    value={flashcardMode.verbGroup}
                                    onChange={(e) => setFlashcardMode({ ...flashcardMode, verbGroup: e.target.value })}
                                >
                                    <option value="all">Tous les verbes</option>
                                    <option value="regular">Verbes réguliers</option>
                                    <option value="irregular">Verbes irréguliers</option>
                                    <option value="ar">Verbes en -ar</option>
                                    <option value="er">Verbes en -er</option>
                                    <option value="ir">Verbes en -ir</option>
                                </select>

                                <div className="recommendations">
                                    <h4>Recommandations :</h4>
                                    <div className="recommendation-buttons">
                                        <button
                                            className="recommendation-button"
                                            onClick={() => setFlashcardMode({ ...flashcardMode, verbGroup: 'irregular' })}
                                        >
                                            Irréguliers
                                        </button>
                                        <button
                                            className="recommendation-button"
                                            onClick={() => setFlashcardMode({ ...flashcardMode, verbGroup: 'ar' })}
                                        >
                                            Verbes en -ar
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className="selector-group">
                                <label>Groupe de temps</label>
                                <select
                                    className="flashcard-select"
                                    value={flashcardMode.tenseGroup}
                                    onChange={(e) => setFlashcardMode({ ...flashcardMode, tenseGroup: e.target.value })}
                                >
                                    <option value="all">Tous les temps</option>
                                    <option value="indicative">Indicatif</option>
                                    <option value="subjunctive">Subjonctif</option>
                                    <option value="imperative">Impératif</option>
                                </select>

                                <div className="recommendations">
                                    <h4>Recommandations :</h4>
                                    <div className="recommendation-buttons">
                                        <button
                                            className="recommendation-button"
                                            onClick={() => setFlashcardMode({ ...flashcardMode, tenseGroup: 'subjunctive' })}
                                        >
                                            Subjonctif
                                        </button>
                                        <button
                                            className="recommendation-button"
                                            onClick={() => setFlashcardMode({ ...flashcardMode, tenseGroup: 'indicative' })}
                                        >
                                            Indicatif
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <button className="start-exercise-button" onClick={generateFlashcards}>
                            Générer les cartes
                        </button>
                    </>
                ) : (
                    <div className="flashcards-container">
                        <div className="flashcard-header">
                            <h3>Cartes de conjugaison</h3>
                            <span className="card-counter">Carte {currentCard + 1} / {flashcards.length}</span>
                        </div>

                        {flashcards.length > 0 && (
                            <div className="flashcard" onClick={flipCard}>
                                {!isFlipped ? (
                                    <div className="card-content card-front">
                                        <div className="card-question">
                                            {flashcards[currentCard].subjectText}
                                        </div>
                                        <div className="verb-infinitive">
                                            {flashcards[currentCard].verb} - {getTenseDescription(flashcards[currentCard].tense)}
                                        </div>
                                        <div className="card-hint">Cliquez pour voir la réponse</div>
                                    </div>
                                ) : (
                                    <div className="card-content card-back">
                                        <div className="card-answer">
                                            {flashcards[currentCard].conjugation}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        <div className="flashcard-navigation">
                            <button className="nav-button" onClick={prevCard} disabled={currentCard === 0}>
                                Précédent
                            </button>
                            <button className="flip-button" onClick={flipCard}>
                                {isFlipped ? "Masquer" : "Révéler"}
                            </button>
                            <button
                                className="nav-button"
                                onClick={nextCard}
                                disabled={currentCard === flashcards.length - 1}
                            >
                                Suivant
                            </button>
                        </div>

                        <button className="reset-button" onClick={resetCards}>
                            Mélanger les cartes
                        </button>

                        <button className="back-button" onClick={() => {
                            setFlashcards([]);
                            setActiveFeature('menu');
                        }}>
                            Retour au menu
                        </button>
                    </div>
                )}
            </div>
        );
    };

    // Composant pour les suggestions intelligentes
    const renderSmartSuggestions = () => {
        return (
            <div className="smart-suggestions">
                <div className="suggestions-header">
                    <h2>Suggestions intelligentes</h2>
                    <p>Des exercices personnalisés pour améliorer votre apprentissage.</p>
                </div>

                <div className="suggestions-list">
                    {smartSuggestions.map(suggestion => (
                        <div
                            key={suggestion.id}
                            className={`suggestion-card ${selectedSuggestion === suggestion.id ? 'selected' : ''}`}
                            onClick={() => selectSuggestion(suggestion.id)}
                        >
                            <div className="suggestion-icon">{suggestion.icon}</div>
                            <div className="suggestion-content">
                                <h3>{suggestion.title}</h3>
                                <p>{suggestion.description}</p>
                                <div className="suggestion-meta">
                                    <span className="suggestion-level">{suggestion.level}</span>
                                    <span className="suggestion-count">{suggestion.questionCount} questions</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {selectedSuggestion && (
                    <div className="selected-suggestion-details">
                        <h3>Détails de l'exercice</h3>

                        <div className="detail-sections">
                            <div className="detail-section">
                                <h4>Verbes inclus</h4>
                                <div className="detail-items">
                                    {smartSuggestions.find(s => s.id === selectedSuggestion).verbs.map(verb => (
                                        <span key={verb} className="detail-item verb-item">{verb}</span>
                                    ))}
                                </div>
                            </div>

                            <div className="detail-section">
                                <h4>Temps verbaux</h4>
                                <div className="detail-items">
                                    {smartSuggestions.find(s => s.id === selectedSuggestion).tenses.map(tense => (
                                        <span key={tense} className="detail-item tense-item">
                                            {getTenseDescription(tense)}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="exercise-options">
                            <div className="question-count-option">
                                <label>Nombre de questions :</label>
                                <input
                                    type="range"
                                    min="5"
                                    max="50"
                                    className="range-slider"
                                    value={customQuestionCount || smartSuggestions.find(s => s.id === selectedSuggestion).questionCount}
                                    onChange={(e) => setCustomQuestionCount(Number(e.target.value))}
                                />
                                <span className="question-count-value">
                                    {customQuestionCount || smartSuggestions.find(s => s.id === selectedSuggestion).questionCount}
                                </span>
                            </div>
                        </div>

                        <button className="start-exercise-button" onClick={startExerciseWithSuggestion}>
                            Commencer l'exercice
                        </button>
                    </div>
                )}

                <button className="back-button" onClick={() => {
                    setSelectedSuggestion(null);
                    setActiveFeature('menu');
                }}>
                    Retour au menu
                </button>
            </div>
        );
    };

    // Rendu conditionnel basé sur la fonctionnalité active
    return (
        <div className="advanced-features">
            {activeFeature === 'menu' && renderMainMenu()}
            {activeFeature === 'revision' && renderRevisionMode()}
            {activeFeature === 'flashcards' && renderFlashcardMode()}
            {activeFeature === 'smartSuggestions' && renderSmartSuggestions()}
        </div>
    );
}

export default AdvancedLearningFeatures;