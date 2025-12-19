// components/ProgressTracker.js
import React, { useState } from 'react';

function ProgressTracker({ userProgress, verbDatabase, onBack }) {
    const [activeTab, setActiveTab] = useState('overview'); // overview, verbs, tenses, history

    // Calculer les statistiques globales
    const calculateStats = () => {
        let totalAttempts = 0;
        let totalCorrect = 0;
        let verbsAttempted = 0;
        let tensesAttempted = new Set();
        let totalSessions = 0;
        let recentAccuracy = [];
        let lastSessionDate = null;

        Object.entries(userProgress).forEach(([verb, verbData]) => {
            totalAttempts += verbData.attempts;
            totalCorrect += verbData.correct;
            verbsAttempted++;

            // Compter les temps pratiqués
            Object.keys(verbData.tenses || {}).forEach(tense => {
                tensesAttempted.add(tense);
            });

            // Si le verbe a une date de dernière session
            if (verbData.lastSessionDate &&
                (!lastSessionDate || new Date(verbData.lastSessionDate) > new Date(lastSessionDate))) {
                lastSessionDate = verbData.lastSessionDate;
            }

            // Si le verbe a un historique de sessions
            if (verbData.sessions) {
                totalSessions += verbData.sessions.length;
                // Ajouter les 5 derniers résultats pour calculer la tendance récente
                verbData.sessions.slice(-5).forEach(session => {
                    recentAccuracy.push(session.accuracy);
                });
            }
        });

        return {
            totalAttempts,
            totalCorrect,
            verbsAttempted,
            tensesAttempted: tensesAttempted.size,
            totalSessions,
            accuracy: totalAttempts > 0 ? ((totalCorrect / totalAttempts) * 100).toFixed(1) : 0,
            recentAccuracyAvg: recentAccuracy.length > 0 ?
                (recentAccuracy.reduce((sum, acc) => sum + acc, 0) / recentAccuracy.length).toFixed(1) : 0,
            lastSessionDate
        };
    };

    const stats = calculateStats();

    // Identifier les verbes les plus difficiles
    const getDifficultVerbs = () => {
        return Object.entries(userProgress)
            .filter(([_, data]) => data.attempts >= 5) // Au moins 5 tentatives
            .sort(([_, dataA], [__, dataB]) => {
                const accuracyA = dataA.correct / dataA.attempts;
                const accuracyB = dataB.correct / dataB.attempts;
                return accuracyA - accuracyB;
            })
            .slice(0, 5) // Top 5 des plus difficiles
            .map(([verb, data]) => ({
                verb,
                attempts: data.attempts,
                correct: data.correct,
                accuracy: ((data.correct / data.attempts) * 100).toFixed(1)
            }));
    };

    // Identifier les verbes les plus maîtrisés
    const getMasteredVerbs = () => {
        return Object.entries(userProgress)
            .filter(([_, data]) => data.attempts >= 5) // Au moins 5 tentatives
            .sort(([_, dataA], [__, dataB]) => {
                const accuracyA = dataA.correct / dataA.attempts;
                const accuracyB = dataB.correct / dataB.attempts;
                return accuracyB - accuracyA; // Ordre inversé par rapport à getDifficultVerbs
            })
            .slice(0, 5) // Top 5 des plus maîtrisés
            .map(([verb, data]) => ({
                verb,
                attempts: data.attempts,
                correct: data.correct,
                accuracy: ((data.correct / data.attempts) * 100).toFixed(1)
            }));
    };

    const difficultVerbs = getDifficultVerbs();
    const masteredVerbs = getMasteredVerbs();

    // Identifier les temps les plus difficiles
    const getDifficultTenses = () => {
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

        return Object.entries(tenseStats)
            .filter(([_, data]) => data.attempts >= 5) // Au moins 5 tentatives
            .sort(([_, dataA], [__, dataB]) => {
                const accuracyA = dataA.correct / dataA.attempts;
                const accuracyB = dataB.correct / dataB.attempts;
                return accuracyA - accuracyB;
            })
            .slice(0, 5) // Top 5 des plus difficiles
            .map(([tense, data]) => ({
                tense,
                attempts: data.attempts,
                correct: data.correct,
                accuracy: ((data.correct / data.attempts) * 100).toFixed(1)
            }));
    };

    // Identifier les temps les plus maîtrisés
    const getMasteredTenses = () => {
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

        return Object.entries(tenseStats)
            .filter(([_, data]) => data.attempts >= 5) // Au moins 5 tentatives
            .sort(([_, dataA], [__, dataB]) => {
                const accuracyA = dataA.correct / dataA.attempts;
                const accuracyB = dataB.correct / dataB.attempts;
                return accuracyB - accuracyA; // Ordre inversé
            })
            .slice(0, 5) // Top 5 des plus maîtrisés
            .map(([tense, data]) => ({
                tense,
                attempts: data.attempts,
                correct: data.correct,
                accuracy: ((data.correct / data.attempts) * 100).toFixed(1)
            }));
    };

    const difficultTenses = getDifficultTenses();
    const masteredTenses = getMasteredTenses();

    // Fonction pour formater un nom de temps verbal
    const formatTenseName = (tenseId) => {
        const tenseNames = {
            present: "Présent",
            imperfect: "Imparfait",
            preterite: "Passé simple",
            future: "Futur simple",
            conditional: "Conditionnel",
            presentPerfect: "Passé composé",
            presentSubjunctive: "Subjonctif présent",
            imperfectSubjunctive: "Subjonctif imparfait",
            perfectSubjunctive: "Subjonctif passé",
            imperative: "Impératif"
        };

        return tenseNames[tenseId] || tenseId;
    };

    // Obtenir le pourcentage global de maîtrise
    const getMasteryPercentage = () => {
        const allVerbs = verbDatabase.length;
        const allTenses = 10; // Nombre total de temps verbaux disponibles

        const verbsWithHighAccuracy = Object.entries(userProgress)
            .filter(([_, data]) => data.attempts >= 5 && (data.correct / data.attempts) >= 0.8)
            .length;

        const tensesWithHighAccuracy = Object.entries(getDifficultTenses())
            .filter(([_, data]) => data.accuracy >= 80)
            .length;

        const verbMastery = (verbsWithHighAccuracy / allVerbs) * 100;
        const tenseMastery = (tensesWithHighAccuracy / allTenses) * 100;

        return ((verbMastery + tenseMastery) / 2).toFixed(1);
    };

    const renderOverviewTab = () => (
        <>
            <div className="stats-summary">
                <div className="stat-box">
                    <h3>Exercices</h3>
                    <p className="stat-value">{stats.totalAttempts}</p>
                    <p className="stat-label">questions répondues</p>
                </div>

                <div className="stat-box">
                    <h3>Précision</h3>
                    <p className="stat-value">{stats.accuracy}%</p>
                    <p className="stat-label">de réponses correctes</p>
                </div>

                <div className="stat-box">
                    <h3>Maîtrise</h3>
                    <p className="stat-value">{getMasteryPercentage()}%</p>
                    <p className="stat-label">du programme</p>
                </div>

                <div className="stat-box">
                    <h3>Verbes</h3>
                    <p className="stat-value">{stats.verbsAttempted}</p>
                    <p className="stat-label">verbes pratiqués</p>
                </div>

                <div className="stat-box">
                    <h3>Temps</h3>
                    <p className="stat-value">{stats.tensesAttempted}</p>
                    <p className="stat-label">temps pratiqués</p>
                </div>

                <div className="stat-box">
                    <h3>Sessions</h3>
                    <p className="stat-value">{stats.totalSessions || "-"}</p>
                    <p className="stat-label">d'exercices</p>
                </div>
            </div>

            <div className="progress-sections">
                <div className="difficult-section">
                    <h3>Verbes à réviser</h3>
                    {difficultVerbs.length > 0 ? (
                        <table className="stats-table">
                            <thead>
                                <tr>
                                    <th>Verbe</th>
                                    <th>Tentatives</th>
                                    <th>Précision</th>
                                </tr>
                            </thead>
                            <tbody>
                                {difficultVerbs.map(verb => (
                                    <tr key={verb.verb}>
                                        <td>{verb.verb}</td>
                                        <td>{verb.attempts}</td>
                                        <td>{verb.accuracy}%</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <p className="no-data">Pas encore assez de données</p>
                    )}
                </div>

                <div className="difficult-section">
                    <h3>Temps à réviser</h3>
                    {difficultTenses.length > 0 ? (
                        <table className="stats-table">
                            <thead>
                                <tr>
                                    <th>Temps</th>
                                    <th>Tentatives</th>
                                    <th>Précision</th>
                                </tr>
                            </thead>
                            <tbody>
                                {difficultTenses.map(tense => (
                                    <tr key={tense.tense}>
                                        <td>{formatTenseName(tense.tense)}</td>
                                        <td>{tense.attempts}</td>
                                        <td>{tense.accuracy}%</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <p className="no-data">Pas encore assez de données</p>
                    )}
                </div>
            </div>
        </>
    );

    const renderVerbsTab = () => (
        <div className="verbs-tab">
            <div className="progress-sections">
                <div className="difficult-section">
                    <h3>Verbes à réviser</h3>
                    {difficultVerbs.length > 0 ? (
                        <table className="stats-table">
                            <thead>
                                <tr>
                                    <th>Verbe</th>
                                    <th>Tentatives</th>
                                    <th>Précision</th>
                                </tr>
                            </thead>
                            <tbody>
                                {difficultVerbs.map(verb => (
                                    <tr key={verb.verb}>
                                        <td>{verb.verb}</td>
                                        <td>{verb.attempts}</td>
                                        <td>{verb.accuracy}%</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <p className="no-data">Pas encore assez de données</p>
                    )}
                </div>

                <div className="mastered-section">
                    <h3>Verbes maîtrisés</h3>
                    {masteredVerbs.length > 0 ? (
                        <table className="stats-table">
                            <thead>
                                <tr>
                                    <th>Verbe</th>
                                    <th>Tentatives</th>
                                    <th>Précision</th>
                                </tr>
                            </thead>
                            <tbody>
                                {masteredVerbs.map(verb => (
                                    <tr key={verb.verb}>
                                        <td>{verb.verb}</td>
                                        <td>{verb.attempts}</td>
                                        <td>{verb.accuracy}%</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <p className="no-data">Pas encore assez de données</p>
                    )}
                </div>
            </div>

            <div className="all-verbs-section">
                <h3>Tous les verbes pratiqués</h3>
                <table className="stats-table full-width">
                    <thead>
                        <tr>
                            <th>Verbe</th>
                            <th>Tentatives</th>
                            <th>Précision</th>
                            <th>Dernière pratique</th>
                        </tr>
                    </thead>
                    <tbody>
                        {Object.entries(userProgress)
                            .sort(([verbA, _], [verbB, __]) => verbA.localeCompare(verbB))
                            .map(([verb, data]) => {
                                // Trouver la date la plus récente parmi tous les temps
                                let lastPracticed = null;
                                Object.values(data.tenses || {}).forEach(tense => {
                                    if (tense.lastPracticed && (!lastPracticed || new Date(tense.lastPracticed) > new Date(lastPracticed))) {
                                        lastPracticed = tense.lastPracticed;
                                    }
                                });

                                return (
                                    <tr key={verb}>
                                        <td>{verb}</td>
                                        <td>{data.attempts}</td>
                                        <td>{((data.correct / data.attempts) * 100).toFixed(1)}%</td>
                                        <td>{lastPracticed ? new Date(lastPracticed).toLocaleDateString() : '-'}</td>
                                    </tr>
                                );
                            })}
                    </tbody>
                </table>
            </div>
        </div>
    );

    const renderTensesTab = () => (
        <div className="tenses-tab">
            <div className="progress-sections">
                <div className="difficult-section">
                    <h3>Temps à réviser</h3>
                    {difficultTenses.length > 0 ? (
                        <table className="stats-table">
                            <thead>
                                <tr>
                                    <th>Temps</th>
                                    <th>Tentatives</th>
                                    <th>Précision</th>
                                </tr>
                            </thead>
                            <tbody>
                                {difficultTenses.map(tense => (
                                    <tr key={tense.tense}>
                                        <td>{formatTenseName(tense.tense)}</td>
                                        <td>{tense.attempts}</td>
                                        <td>{tense.accuracy}%</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <p className="no-data">Pas encore assez de données</p>
                    )}
                </div>

                <div className="mastered-section">
                    <h3>Temps maîtrisés</h3>
                    {masteredTenses.length > 0 ? (
                        <table className="stats-table">
                            <thead>
                                <tr>
                                    <th>Temps</th>
                                    <th>Tentatives</th>
                                    <th>Précision</th>
                                </tr>
                            </thead>
                            <tbody>
                                {masteredTenses.map(tense => (
                                    <tr key={tense.tense}>
                                        <td>{formatTenseName(tense.tense)}</td>
                                        <td>{tense.attempts}</td>
                                        <td>{tense.accuracy}%</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <p className="no-data">Pas encore assez de données</p>
                    )}
                </div>
            </div>

            <div className="all-tenses-section">
                <h3>Tous les temps pratiqués</h3>
                {(() => {
                    // Collecter les statistiques pour tous les temps
                    const tenseStats = {};

                    Object.values(userProgress).forEach(verbData => {
                        Object.entries(verbData.tenses || {}).forEach(([tense, data]) => {
                            if (!tenseStats[tense]) {
                                tenseStats[tense] = { attempts: 0, correct: 0, lastPracticed: null };
                            }
                            tenseStats[tense].attempts += data.attempts;
                            tenseStats[tense].correct += data.correct;

                            // Mettre à jour la dernière date de pratique
                            if (data.lastPracticed && (!tenseStats[tense].lastPracticed ||
                                new Date(data.lastPracticed) > new Date(tenseStats[tense].lastPracticed))) {
                                tenseStats[tense].lastPracticed = data.lastPracticed;
                            }
                        });
                    });

                    return Object.keys(tenseStats).length > 0 ? (
                        <table className="stats-table full-width">
                            <thead>
                                <tr>
                                    <th>Temps</th>
                                    <th>Tentatives</th>
                                    <th>Précision</th>
                                    <th>Dernière pratique</th>
                                </tr>
                            </thead>
                            <tbody>
                                {Object.entries(tenseStats)
                                    .sort(([tenseA, _], [tenseB, __]) => tenseA.localeCompare(tenseB))
                                    .map(([tense, data]) => (
                                        <tr key={tense}>
                                            <td>{formatTenseName(tense)}</td>
                                            <td>{data.attempts}</td>
                                            <td>{((data.correct / data.attempts) * 100).toFixed(1)}%</td>
                                            <td>{data.lastPracticed ? new Date(data.lastPracticed).toLocaleDateString() : '-'}</td>
                                        </tr>
                                    ))
                                }
                            </tbody>
                        </table>
                    ) : (
                        <p className="no-data">Pas encore assez de données</p>
                    );
                })()}
            </div>
        </div>
    );

    const renderHistoryTab = () => (
        <div className="history-tab">
            <h3>Historique des sessions d'exercice</h3>
            <p className="feature-info">Cette fonctionnalité sera disponible dans une prochaine mise à jour.</p>

            <div className="history-placeholder">
                <div className="placeholder-text">
                    <p>L'historique vous permettra de voir:</p>
                    <ul>
                        <li>Les dates et heures de vos sessions d'exercice</li>
                        <li>Le nombre de questions par session</li>
                        <li>Les taux de réussite par session</li>
                        <li>L'évolution de vos performances au fil du temps</li>
                    </ul>
                </div>
            </div>
        </div>
    );

    return (
        <div className="progress-tracker">
            <h2>Suivi des progrès</h2>

            <div className="progress-tabs">
                <button
                    className={activeTab === 'overview' ? 'active' : ''}
                    onClick={() => setActiveTab('overview')}
                >
                    Vue générale
                </button>
                <button
                    className={activeTab === 'verbs' ? 'active' : ''}
                    onClick={() => setActiveTab('verbs')}
                >
                    Verbes
                </button>
                <button
                    className={activeTab === 'tenses' ? 'active' : ''}
                    onClick={() => setActiveTab('tenses')}
                >
                    Temps verbaux
                </button>
                <button
                    className={activeTab === 'history' ? 'active' : ''}
                    onClick={() => setActiveTab('history')}
                >
                    Historique
                </button>
            </div>

            <div className="tab-content">
                {activeTab === 'overview' && renderOverviewTab()}
                {activeTab === 'verbs' && renderVerbsTab()}
                {activeTab === 'tenses' && renderTensesTab()}
                {activeTab === 'history' && renderHistoryTab()}
            </div>

            <button className="back-button" onClick={onBack}>Retour</button>
        </div>
    );
}

export default ProgressTracker;