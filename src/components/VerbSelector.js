import React, { useState } from 'react';

function VerbSelector({ selectedVerbs, setSelectedVerbs, verbDatabase }) {
    const [searchTerm, setSearchTerm] = useState('');
    const [filter, setFilter] = useState('all'); // all, regular, irregular
    const [isCollapsed, setIsCollapsed] = useState(false);

    const filteredVerbs = verbDatabase.filter(verb => {
        const matchesSearch = verb.infinitive.includes(searchTerm.toLowerCase()) ||
            verb.translation.includes(searchTerm.toLowerCase());
        const matchesFilter = filter === 'all' ||
            (filter === 'regular' && verb.type === 'regular') ||
            (filter === 'irregular' && verb.type === 'irregular');
        return matchesSearch && matchesFilter;
    });

    const toggleVerb = (verbId) => {
        if (selectedVerbs.includes(verbId)) {
            setSelectedVerbs(selectedVerbs.filter(id => id !== verbId));
        } else {
            setSelectedVerbs([...selectedVerbs, verbId]);
        }
    };

    const selectAll = () => {
        setSelectedVerbs(filteredVerbs.map(verb => verb.infinitive));
    };

    const deselectAll = () => {
        setSelectedVerbs([]);
    };

    return (
        <div className="verb-selector">
            <div className="verb-selector-header" onClick={() => setIsCollapsed(!isCollapsed)}>
                <h2>Sélectionner les verbes ({selectedVerbs.length} sélectionnés)</h2>
                <button className="collapse-button">
                    {isCollapsed ? '▼' : '▲'}
                </button>
            </div>

            {!isCollapsed && (
                <>
                    <div className="verb-filters">
                        <input
                            type="text"
                            placeholder="Rechercher un verbe..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="verb-search"
                        />

                        <div className="filter-buttons">
                            <button
                                className={filter === 'all' ? 'active' : ''}
                                onClick={() => setFilter('all')}
                            >
                                Tous
                            </button>
                            <button
                                className={filter === 'regular' ? 'active' : ''}
                                onClick={() => setFilter('regular')}
                            >
                                Réguliers
                            </button>
                            <button
                                className={filter === 'irregular' ? 'active' : ''}
                                onClick={() => setFilter('irregular')}
                            >
                                Irréguliers
                            </button>
                        </div>

                        <div className="selection-buttons">
                            <button onClick={selectAll}>Tout sélectionner</button>
                            <button onClick={deselectAll}>Tout désélectionner</button>
                        </div>
                    </div>

                    <div className="verb-grid">
                        {filteredVerbs.map(verb => (
                            <label key={verb.infinitive} className="verb-checkbox">
                                <input
                                    type="checkbox"
                                    checked={selectedVerbs.includes(verb.infinitive)}
                                    onChange={() => toggleVerb(verb.infinitive)}
                                />
                                <div>
                                    <span className="verb-name">{verb.infinitive}</span>
                                    <span className="verb-translation" title={verb.translation}>
                                        {/* La traduction est affichée en infobulle au survol */}
                                    </span>
                                </div>
                            </label>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}

export default VerbSelector;