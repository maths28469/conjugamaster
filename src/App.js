// App.js - Composant principal de l'application avec fonctionnalités avancées

import React, { useState, useEffect, useContext } from 'react';
import './App.css';
import './AdvancedFeatures.css'; // Importation des nouveaux styles
import './theme.css'; // Assurez-vous d'importer ce fichier CSS
import Header from './components/Header';
import VerbSelector from './components/VerbSelector';
import TenseSelector from './components/TenseSelector';
import QuestionCountSelector from './components/QuestionCountSelector';
import ExerciseScreen from './components/ExerciseScreen';
import ProgressTracker from './components/ProgressTracker';
import AdvancedLearningFeatures from './components/AdvancedLearningFeatures'; // Nouveau composant
import { verbDatabase } from './data/verbDatabase';
import { ThemeContext, ThemeProvider } from './contexts/ThemeContext'; // Ajout du contexte de thème

// Contenu principal de l'application qui utilise le contexte de thème
function AppContent() {
  // Accéder au contexte de thème
  const { isDarkMode } = useContext(ThemeContext);

  // États pour gérer les sélections et le suivi des progrès
  const [selectedTenses, setSelectedTenses] = useState([]);
  const [selectedVerbs, setSelectedVerbs] = useState([]);
  const [questionCount, setQuestionCount] = useState(20);
  const [currentScreen, setCurrentScreen] = useState('home'); // home, select, exercise, progress, advanced
  const [exerciseResults, setExerciseResults] = useState([]);
  const [userProgress, setUserProgress] = useState({});

  // Charger les progrès de l'utilisateur depuis le stockage local au chargement
  useEffect(() => {
    const savedProgress = localStorage.getItem('userProgress');
    if (savedProgress) {
      setUserProgress(JSON.parse(savedProgress));
    }

    // Charger les préférences de l'utilisateur
    const savedQuestionCount = localStorage.getItem('questionCount');
    if (savedQuestionCount) {
      setQuestionCount(parseInt(savedQuestionCount));
    }
  }, []);

  // Sauvegarder les progrès de l'utilisateur
  useEffect(() => {
    if (Object.keys(userProgress).length > 0) {
      localStorage.setItem('userProgress', JSON.stringify(userProgress));
    }
  }, [userProgress]);

  // Sauvegarder le nombre de questions
  useEffect(() => {
    localStorage.setItem('questionCount', questionCount.toString());
  }, [questionCount]);

  // Gérer le changement d'écran
  const navigateTo = (screen) => {
    setCurrentScreen(screen);
  };

  // Mettre à jour les progrès après un exercice
  const updateProgress = (verb, tense, isCorrect) => {
    const now = new Date().toISOString();

    setUserProgress(prevProgress => {
      // Données du verbe
      const verbProgress = prevProgress[verb] || {
        attempts: 0,
        correct: 0,
        tenses: {},
        sessions: [],
        lastSessionDate: now
      };

      // Données du temps verbal
      const tenseProgress = verbProgress.tenses[tense] || {
        attempts: 0,
        correct: 0,
        lastPracticed: now
      };

      return {
        ...prevProgress,
        [verb]: {
          attempts: verbProgress.attempts + 1,
          correct: verbProgress.correct + (isCorrect ? 1 : 0),
          lastSessionDate: now,
          tenses: {
            ...verbProgress.tenses,
            [tense]: {
              attempts: tenseProgress.attempts + 1,
              correct: tenseProgress.correct + (isCorrect ? 1 : 0),
              lastPracticed: now
            }
          },
          sessions: [...verbProgress.sessions]
        }
      };
    });
  };

  // Enregistrer une session d'exercice complète
  const recordExerciseSession = (results) => {
    const correctCount = results.filter(r => r.isCorrect).length;
    const totalCount = results.length;
    const accuracy = totalCount > 0 ? (correctCount / totalCount) * 100 : 0;

    const session = {
      date: new Date().toISOString(),
      questionCount: totalCount,
      correctCount,
      accuracy,
      verbs: [...new Set(results.map(r => r.verb))],
      tenses: [...new Set(results.map(r => r.tense))]
    };

    // Mettre à jour la session pour chaque verbe pratiqué
    setUserProgress(prevProgress => {
      const updatedProgress = { ...prevProgress };

      session.verbs.forEach(verb => {
        if (!updatedProgress[verb]) {
          updatedProgress[verb] = {
            attempts: 0,
            correct: 0,
            tenses: {},
            sessions: []
          };
        }

        updatedProgress[verb].sessions = [
          ...(updatedProgress[verb].sessions || []),
          {
            date: session.date,
            accuracy: accuracy,
            questionCount: session.questionCount
          }
        ];

        // Limiter à 10 sessions maximum par verbe pour économiser de l'espace
        if (updatedProgress[verb].sessions.length > 10) {
          updatedProgress[verb].sessions = updatedProgress[verb].sessions.slice(-10);
        }
      });

      return updatedProgress;
    });

    return session;
  };

  // Commencer l'exercice
  const startExercise = () => {
    if (selectedTenses.length === 0 || selectedVerbs.length === 0) {
      alert('Veuillez sélectionner au moins un temps et un verbe.');
      return;
    }

    navigateTo('exercise');
  };

  // Contenus des différents écrans
  const renderScreen = () => {
    switch (currentScreen) {
      case 'home':
        return (
          <div className="home-screen">
            <h2>Bienvenue sur ConjugaMaster</h2>
            <p>Améliorez votre conjugaison des verbes en espagnol</p>
            <button onClick={() => navigateTo('select')}>Commencer un exercice</button>
            <button onClick={() => navigateTo('progress')}>Voir mes progrès</button>
            <button onClick={() => navigateTo('advanced')}>Fonctionnalités avancées</button>
          </div>
        );

      case 'select':
        return (
          <div className="select-screen">
            <TenseSelector
              selectedTenses={selectedTenses}
              setSelectedTenses={setSelectedTenses}
            />
            <VerbSelector
              selectedVerbs={selectedVerbs}
              setSelectedVerbs={setSelectedVerbs}
              verbDatabase={verbDatabase}
            />
            <QuestionCountSelector
              questionCount={questionCount}
              setQuestionCount={setQuestionCount}
            />
            <div className="action-buttons">
              <button onClick={() => navigateTo('home')}>Retour</button>
              <button onClick={startExercise} disabled={selectedTenses.length === 0 || selectedVerbs.length === 0}>
                Commencer l'exercice
              </button>
            </div>
          </div>
        );

      case 'exercise':
        return (
          <ExerciseScreen
            selectedTenses={selectedTenses}
            selectedVerbs={selectedVerbs}
            verbDatabase={verbDatabase}
            questionCount={questionCount}
            onExerciseComplete={(results) => {
              setExerciseResults(results);
              recordExerciseSession(results);
              navigateTo('results');
            }}
            updateProgress={updateProgress}
          />
        );

      case 'results':
        return (
          <div className="results-screen">
            <h2>Résultats</h2>
            <div className="results-summary">
              <p>Score: {exerciseResults.filter(r => r.isCorrect).length} / {exerciseResults.length}</p>
            </div>
            <div className="results-details">
              {exerciseResults.map((result, index) => (
                <div key={index} className={`result-item ${result.isCorrect ? 'correct' : 'incorrect'}`}>
                  <p><strong>Verbe:</strong> {result.verb}</p>
                  <p><strong>Temps:</strong> {result.tense}</p>
                  <p><strong>Sujet:</strong> {result.subject}</p>
                  <p><strong>Votre réponse:</strong> {result.userAnswer}</p>
                  <p><strong>Réponse correcte:</strong> {result.correctAnswer}</p>
                </div>
              ))}
            </div>
            <div className="action-buttons">
              <button onClick={() => navigateTo('home')}>Accueil</button>
              <button onClick={() => navigateTo('progress')}>Voir mes progrès</button>
              <button onClick={() => navigateTo('exercise')}>Nouvel exercice</button>
            </div>
          </div>
        );

      case 'progress':
        return (
          <ProgressTracker
            userProgress={userProgress}
            verbDatabase={verbDatabase}
            onBack={() => navigateTo('home')}
          />
        );

      case 'advanced':
        return (
          <AdvancedLearningFeatures
            userProgress={userProgress}
            verbDatabase={verbDatabase}
            selectedVerbs={selectedVerbs}
            setSelectedVerbs={setSelectedVerbs}
            selectedTenses={selectedTenses}
            setSelectedTenses={setSelectedTenses}
            navigateTo={navigateTo}
            setQuestionCount={setQuestionCount}
          />
        );

      default:
        return <div>Écran inconnu</div>;
    }
  };

  return (
    <div className={`app ${isDarkMode ? 'dark-theme' : ''}`}>
      <Header navigateTo={navigateTo} currentScreen={currentScreen} />
      <main>
        {renderScreen()}
      </main>
    </div>
  );
}

// Composant App qui enveloppe AppContent avec ThemeProvider
function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

export default App;