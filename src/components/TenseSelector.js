import React from 'react';

function TenseSelector({ selectedTenses, setSelectedTenses }) {
    const tenses = {
        indicative: {
            name: "Indicatif",
            tenses: [
                { id: "present", name: "Présent" },
                { id: "imperfect", name: "Imparfait" },
                { id: "preterite", name: "Passé simple" },
                { id: "future", name: "Futur simple" },
                { id: "conditional", name: "Conditionnel présent" },
                { id: "presentPerfect", name: "Passé composé" }
            ]
        },
        subjunctive: {
            name: "Subjonctif",
            tenses: [
                { id: "presentSubjunctive", name: "Présent" },
                { id: "imperfectSubjunctive", name: "Imparfait" },
                { id: "perfectSubjunctive", name: "Passé" }
            ]
        },
        imperative: {
            name: "Impératif",
            tenses: [
                { id: "imperative", name: "Impératif" }
            ]
        }
    };

    const toggleTense = (tenseId) => {
        if (selectedTenses.includes(tenseId)) {
            setSelectedTenses(selectedTenses.filter(id => id !== tenseId));
        } else {
            setSelectedTenses([...selectedTenses, tenseId]);
        }
    };

    const selectAllMode = (modeTenses) => {
        const tenseIds = modeTenses.map(tense => tense.id);
        const newSelected = [...new Set([...selectedTenses, ...tenseIds])];
        setSelectedTenses(newSelected);
    };

    const deselectAllMode = (modeTenses) => {
        const tenseIds = modeTenses.map(tense => tense.id);
        setSelectedTenses(selectedTenses.filter(id => !tenseIds.includes(id)));
    };

    return (
        <div className="tense-selector">
            <h2>Sélectionner les temps</h2>

            {Object.entries(tenses).map(([modeKey, mode]) => (
                <div key={modeKey} className="tense-group">
                    <div className="tense-group-header">
                        <h3>{mode.name}</h3>
                        <div className="tense-group-actions">
                            <button
                                className="small-button"
                                onClick={() => selectAllMode(mode.tenses)}
                            >
                                Tout
                            </button>
                            <button
                                className="small-button"
                                onClick={() => deselectAllMode(mode.tenses)}
                            >
                                Aucun
                            </button>
                        </div>
                    </div>

                    <div className="tense-options">
                        {mode.tenses.map(tense => (
                            <label key={tense.id} className="tense-checkbox">
                                <input
                                    type="checkbox"
                                    checked={selectedTenses.includes(tense.id)}
                                    onChange={() => toggleTense(tense.id)}
                                />
                                {tense.name}
                            </label>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
}

export default TenseSelector;