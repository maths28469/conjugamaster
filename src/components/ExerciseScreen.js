// components/ExerciseScreen.js
import React, { useState, useEffect } from 'react';

function ExerciseScreen({ selectedTenses, selectedVerbs, verbDatabase, onExerciseComplete, updateProgress, questionCount }) {
    const [currentQuestion, setCurrentQuestion] = useState(null);
    const [userAnswer, setUserAnswer] = useState('');
    const [feedback, setFeedback] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [results, setResults] = useState([]);
    const [showExplanation, setShowExplanation] = useState(false);

    // Sujets pour la conjugaison
    const subjects = {
        yo: "yo",
        tu: "tú",
        el: "él/ella/usted",
        nosotros: "nosotros",
        vosotros: "vosotros",
        ellos: "ellos/ellas/ustedes"
    };

    // Générer les questions d'exercice
    useEffect(() => {
        const generatedQuestions = [];

        // Pour chaque verbe sélectionné
        for (const verbInfinitive of selectedVerbs) {
            const verb = verbDatabase.find(v => v.infinitive === verbInfinitive);

            // Pour chaque temps sélectionné
            for (const tenseId of selectedTenses) {
                // Pour chaque sujet
                for (const [subjectKey, subjectText] of Object.entries(subjects)) {
                    // Trouver le bon mode pour ce temps
                    let mode;
                    if (tenseId.includes('Subjunctive')) {
                        mode = 'subjunctive';
                    } else if (tenseId === 'imperative') {
                        mode = 'imperative';
                    } else {
                        mode = 'indicative';
                    }

                    // Certains sujets ne sont pas valides pour l'impératif
                    if (mode === 'imperative' && (subjectKey === 'yo' || subjectKey === 'el')) {
                        continue;
                    }

                    generatedQuestions.push({
                        verb: verb.infinitive,
                        tense: tenseId,
                        mode,
                        subject: subjectKey,
                        subjectText,
                        correctAnswer: verb.conjugations[mode][tenseId][subjectKey]
                    });
                }
            }
        }

        // Mélanger les questions
        for (let i = generatedQuestions.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [generatedQuestions[i], generatedQuestions[j]] = [generatedQuestions[j], generatedQuestions[i]];
        }

        // Limiter au nombre de questions choisi
        const limitedQuestions = generatedQuestions.slice(0, questionCount);

        setQuestions(limitedQuestions);
        if (limitedQuestions.length > 0) {
            setCurrentQuestion(limitedQuestions[0]);
        }
    }, [selectedTenses, selectedVerbs, verbDatabase, questionCount]);

    // Fonction pour vérifier la réponse
    const checkAnswer = () => {
        const isCorrect = userAnswer.trim().toLowerCase() === currentQuestion.correctAnswer.toLowerCase();

        // Mettre à jour les résultats
        setResults([...results, {
            verb: currentQuestion.verb,
            tense: currentQuestion.tense,
            subject: currentQuestion.subjectText,
            userAnswer: userAnswer,
            correctAnswer: currentQuestion.correctAnswer,
            isCorrect
        }]);

        // Mettre à jour les progrès
        updateProgress(currentQuestion.verb, currentQuestion.tense, isCorrect);

        // Afficher le feedback
        setFeedback({
            isCorrect,
            correctAnswer: currentQuestion.correctAnswer
        });

        setShowExplanation(true);
    };

    // Fonction pour passer à la question suivante
    const nextQuestion = () => {
        if (currentIndex < questions.length - 1) {
            setCurrentIndex(currentIndex + 1);
            setCurrentQuestion(questions[currentIndex + 1]);
            setUserAnswer('');
            setFeedback(null);
            setShowExplanation(false);
        } else {
            // Exercice terminé
            onExerciseComplete(results);
        }
    };

    // Obtenir la description du temps verbal
    const getTenseDescription = (tenseId) => {
        const tenseDescriptions = {
            present: "Présent de l'indicatif - actions habituelles ou états actuels",
            imperfect: "Imparfait de l'indicatif - actions continues ou habituelles dans le passé",
            preterite: "Passé simple - actions terminées dans le passé",
            future: "Futur simple - actions qui se dérouleront dans le futur",
            conditional: "Conditionnel présent - actions hypothétiques ou souhaits",
            presentPerfect: "Passé composé - actions terminées avec un lien au présent",
            presentSubjunctive: "Présent du subjonctif - exprime le doute, souhait, incertitude au présent",
            imperfectSubjunctive: "Imparfait du subjonctif - exprime le doute, souhait, incertitude au passé",
            perfectSubjunctive: "Passé du subjonctif - actions terminées avec doute ou incertitude",
            imperative: "Impératif - pour donner des ordres ou des instructions"
        };

        return tenseDescriptions[tenseId] || tenseId;
    };

    if (!currentQuestion) {
        return <div className="loading">Chargement de l'exercice...</div>;
    }

    return (
        <div className="exercise-screen">
            <div className="progress-bar">
                <div className="progress-text">Question {currentIndex + 1} / {questions.length}</div>
                <div className="progress-fill" style={{ width: `${(currentIndex / questions.length) * 100}%` }}></div>
            </div>

            <div className="question-card">
                <h2>Conjuguez le verbe</h2>

                <div className="verb-info">
                    <div className="verb-infinitive">
                        <strong>Verbe:</strong> {currentQuestion.verb}
                    </div>
                    <div className="verb-tense">
                        <strong>Temps:</strong> {getTenseDescription(currentQuestion.tense)}
                    </div>
                    <div className="verb-subject">
                        <strong>Sujet:</strong> {currentQuestion.subjectText}
                    </div>
                </div>

                <div className="answer-input">
                    <input
                        type="text"
                        value={userAnswer}
                        onChange={(e) => setUserAnswer(e.target.value)}
                        placeholder="Votre réponse..."
                        disabled={!!feedback}
                        onKeyPress={(e) => {
                            if (e.key === 'Enter' && userAnswer.trim() && !feedback) {
                                checkAnswer();
                            }
                        }}
                    />

                    {!feedback ? (
                        <button onClick={checkAnswer} disabled={!userAnswer.trim()}>
                            Vérifier
                        </button>
                    ) : (
                        <button onClick={nextQuestion}>
                            {currentIndex < questions.length - 1 ? "Question suivante" : "Terminer l'exercice"}
                        </button>
                    )}
                </div>

                {feedback && (
                    <div className={`feedback ${feedback.isCorrect ? 'correct' : 'incorrect'}`}>
                        <p>
                            {feedback.isCorrect
                                ? "Correct ! Bien joué."
                                : `Incorrect. La bonne réponse est: ${feedback.correctAnswer}`}
                        </p>
                    </div>
                )}

                {showExplanation && (
                    <div className="explanation">
                        <h3>Explication</h3>
                        <p>
                            Le verbe <strong>{currentQuestion.verb}</strong> conjugué au {getTenseDescription(currentQuestion.tense)} avec le sujet <strong>{currentQuestion.subjectText}</strong> donne <strong>{currentQuestion.correctAnswer}</strong>.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}

export default ExerciseScreen;