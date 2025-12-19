import React from 'react';
function QuestionCountSelector({ questionCount, setQuestionCount }) {
    // Valeurs minimale et maximale pour le slider
    const minQuestions = 5;
    const maxQuestions = 100;

    // Fonction pour gérer le changement de valeur
    const handleCountChange = (event) => {
        setQuestionCount(Number(event.target.value));
    };

    return (
        <div className="question-count-container">
            <h3>Nombre de questions par exercice</h3>

            <div className="slider-container">
                <div className="slider-value">
                    {questionCount}
                </div>

                <input
                    type="range"
                    min={minQuestions}
                    max={maxQuestions}
                    value={questionCount}
                    onChange={handleCountChange}
                    className="range-slider"
                />

                <div className="range-labels">
                    <span>{minQuestions}</span>
                    <span>{maxQuestions}</span>
                </div>
            </div>

            {/* Nous ne rendons pas l'élément qui affichait le nombre indésirable */}
        </div>
    );
}

export default QuestionCountSelector;