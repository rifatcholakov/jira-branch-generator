import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
const { clipboard, shell } = window.require('electron');

function App() {
    // 🌟 States
    const [jiraLink, setJiraLink] = useState('');
    const [taskTitle, setTaskTitle] = useState('');
    const [branchType, setBranchType] = useState('feature');
    const [branchName, setBranchName] = useState('');
    const [copied, setCopied] = useState(false);
    const [history, setHistory] = useState([]);
    const [darkMode, setDarkMode] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    // 🧱 Load saved settings
    useEffect(() => {
        const savedType = localStorage.getItem('branchType');
        if (savedType) setBranchType(savedType);

        const savedHistory = localStorage.getItem('branchHistory');
        try {
            if (savedHistory) setHistory(JSON.parse(savedHistory));
        } catch (e) {
            console.error('Failed to parse branch history', e);
        }

        const savedTheme = localStorage.getItem('darkMode');
        if (savedTheme === 'true') setDarkMode(true);
    }, []);

    // 💾 Save settings
    useEffect(() => localStorage.setItem('branchType', branchType), [branchType]);
    useEffect(() => localStorage.setItem('darkMode', darkMode), [darkMode]);

    // 🎨 Theme variables
    const theme = darkMode
        ? {
            bg: '#1e1e1e',
            contentBg: '#2a2a2a',
            text: '#f2f2f2',
            border: '#333',
            buttonPrimary: '#0078D7',
            buttonCopy: '#28a745',
            buttonJira: '#f39c12',
            inputBg: '#2a2a2a',
            inputBorder: '#555',
            toggleBg: '#555',
            toggleText: '#fff'
        }
        : {
            bg: '#ffffff',
            contentBg: '#f9f9f9',
            text: '#000000',
            border: '#ddd',
            buttonPrimary: '#0078D7',
            buttonCopy: '#28a745',
            buttonJira: '#f39c12',
            inputBg: 'white',
            inputBorder: '#ccc',
            toggleBg: '#eee',
            toggleText: '#000'
        };

    // 🪄 Generate branch
    const generateBranch = () => {
        const regex = /[A-Z]+-\d+/;
        const match = jiraLink.match(regex);

        if (!jiraLink.trim()) {
            setErrorMsg('⚠️ Please enter a Jira link.');
            return;
        }

        if (!match) {
            setErrorMsg('⚠️ Invalid Jira link — please paste a valid one.');
            return;
        }

        setErrorMsg('');

        const ticketKey = match[0];
        let formattedTitle = taskTitle
            .trim()
            .toLowerCase()
            .replace(/#/g, 'sharp')
            .replace(/[^a-z0-9\s-]/g, '')
            .replace(/\s+/g, '-')
            .replace(/^-+|-+$/g, '');

        const branch = `${branchType}/${ticketKey}${formattedTitle ? '-' + formattedTitle : ''}`;
        setBranchName(branch);
        clipboard.writeText(branch);
        triggerCopyAnimation();

        const newEntry = { branch, jiraLink, timestamp: new Date().toLocaleString() };
        const updatedHistory = [newEntry, ...history].slice(0, 10);
        setHistory(updatedHistory);
        localStorage.setItem('branchHistory', JSON.stringify(updatedHistory));
    };

    const copyAgain = (text) => {
        clipboard.writeText(text || branchName);
        triggerCopyAnimation();
    };

    const triggerCopyAnimation = () => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            generateBranch();
        }
    };

    const openJira = (link) => {
        const url = link || jiraLink;
        if (!url.trim()) {
            setErrorMsg('⚠️ No Jira link provided.');
            return;
        }
        setErrorMsg('');
        shell.openExternal(url);
    };

    const toggleDarkMode = () => setDarkMode(!darkMode);

    const clearHistory = () => {
        if (window.confirm('Are you sure you want to clear your branch history?')) {
            setHistory([]);
            localStorage.removeItem('branchHistory');
        }
    };

    // 🏗 Layout
    return (
        <div
            style={{
                backgroundColor: theme.bg,
                minHeight: '100vh',
                padding: 20,
                transition: 'all 0.3s ease'
            }}
        >
            <div
                style={{
                    maxWidth: 600,
                    margin: '0 auto',
                    color: theme.text,
                    fontFamily: 'Arial'
                }}
            >
                {/* Header */}
                <h2 style={{ textAlign: 'center' }}>Jira → Bitbucket Branch Generator</h2>

                {/* Dark/Light Mode */}
                <div style={{ textAlign: 'center', marginBottom: 20 }}>
                    <button
                        onClick={toggleDarkMode}
                        style={{
                            backgroundColor: theme.toggleBg,
                            color: theme.toggleText,
                            border: '1px solid #888',
                            borderRadius: 6,
                            padding: '6px 12px',
                            cursor: 'pointer',
                            transition: 'all 0.3s ease'
                        }}
                    >
                        {darkMode ? '☀️ Switch to Light Mode' : '🌙 Switch to Dark Mode'}
                    </button>
                </div>

                {/* Error Message */}
                {errorMsg && (
                    <div style={{
                        color: 'red',
                        fontWeight: 'bold',
                        marginBottom: 8,
                        transition: 'opacity 0.3s ease',
                        textAlign: 'center'
                    }}>
                        {errorMsg}
                    </div>
                )}

                {/* Inputs */}
                <label style={{ fontWeight: 'bold' }}>Jira Link:</label>
                <input
                    type="text"
                    value={jiraLink}
                    onChange={(e) => setJiraLink(e.target.value)}
                    placeholder="Paste Jira link (e.g. https://.../browse/PROJ-123)"
                    onKeyDown={handleKeyPress}
                    style={{
                        width: '100%',
                        padding: '8px',
                        margin: '8px 0',
                        borderRadius: 5,
                        border: `1px solid ${theme.inputBorder}`,
                        backgroundColor: theme.inputBg,
                        color: theme.text
                    }}
                />

                <label style={{ fontWeight: 'bold' }}>Task Title:</label>
                <input
                    type="text"
                    value={taskTitle}
                    onChange={(e) => setTaskTitle(e.target.value)}
                    placeholder="Paste Jira task title..."
                    onKeyDown={handleKeyPress}
                    style={{
                        width: '100%',
                        padding: '8px',
                        margin: '8px 0',
                        borderRadius: 5,
                        border: `1px solid ${theme.inputBorder}`,
                        backgroundColor: theme.inputBg,
                        color: theme.text
                    }}
                />

                <label style={{ fontWeight: 'bold' }}>Branch Type:</label>
                <select
                    value={branchType}
                    onChange={(e) => setBranchType(e.target.value)}
                    style={{
                        width: '100%',
                        padding: '8px',
                        margin: '8px 0',
                        borderRadius: 5,
                        border: `1px solid ${theme.inputBorder}`,
                        backgroundColor: theme.inputBg,
                        color: theme.text
                    }}
                >
                    <option value="feature">feature</option>
                    <option value="bugfix">bugfix</option>
                    <option value="hotfix">hotfix</option>
                    <option value="release">release</option>
                </select>

                <button
                    onClick={generateBranch}
                    style={{
                        width: '100%',
                        backgroundColor: theme.buttonPrimary,
                        color: 'white',
                        border: 'none',
                        padding: '10px 0',
                        borderRadius: 5,
                        cursor: 'pointer',
                        marginTop: 10
                    }}
                >
                    Generate Branch
                </button>

                {/* Branch Output */}
                {branchName && (
                    <div
                        style={{
                            marginTop: 20,
                            background: theme.contentBg,
                            padding: 10,
                            borderRadius: 5,
                            border: `1px solid ${theme.border}`
                        }}
                    >
                        <strong>Branch Name:</strong>
                        <div
                            style={{
                                marginTop: 8,
                                fontFamily: 'monospace',
                                background: darkMode ? '#333' : '#eee',
                                padding: '8px',
                                borderRadius: 5,
                                userSelect: 'all'
                            }}
                        >
                            {branchName}
                        </div>

                        <div style={{ display: 'flex', gap: '8px', marginTop: 10 }}>
                            <button
                                onClick={() => copyAgain()}
                                style={{
                                    flex: 1,
                                    padding: '6px 12px',
                                    border: 'none',
                                    backgroundColor: theme.buttonCopy,
                                    color: 'white',
                                    borderRadius: 5,
                                    cursor: 'pointer'
                                }}
                            >
                                📋 Copy Again
                            </button>

                            <button
                                onClick={() => openJira()}
                                style={{
                                    flex: 1,
                                    padding: '6px 12px',
                                    border: 'none',
                                    backgroundColor: theme.buttonJira,
                                    color: 'white',
                                    borderRadius: 5,
                                    cursor: 'pointer'
                                }}
                            >
                                🔗 Open Jira
                            </button>
                        </div>

                        <div
                            style={{
                                opacity: copied ? 1 : 0,
                                color: theme.buttonCopy,
                                marginTop: 6,
                                fontWeight: 'bold',
                                textAlign: 'center',
                                transition: 'opacity 0.5s ease'
                            }}
                        >
                            ✅ Copied to clipboard!
                        </div>
                    </div>
                )}

                {/* Branch History */}
                {history.length > 0 && (
                    <div
                        style={{
                            marginTop: 30,
                            background: theme.contentBg,
                            padding: 10,
                            borderRadius: 5,
                            border: `1px solid ${theme.border}`
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ marginBottom: 10 }}>🧾 Branch History</h3>
                            <button
                                onClick={clearHistory}
                                style={{
                                    backgroundColor: darkMode ? '#444' : '#ddd',
                                    color: darkMode ? '#fff' : '#000',
                                    border: 'none',
                                    borderRadius: 5,
                                    padding: '4px 8px',
                                    cursor: 'pointer'
                                }}
                                title="Clear history"
                            >
                                🧹 Clear
                            </button>
                        </div>

                        {history.map((item, i) => (
                            <div
                                key={i}
                                style={{
                                    borderBottom: `1px solid ${theme.border}`,
                                    padding: '6px 0',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center'
                                }}
                            >
                                <div style={{ flex: 1, marginRight: 10 }}>
                                    <div style={{ fontFamily: 'monospace', fontSize: 13 }}>{item.branch}</div>
                                    <div style={{ fontSize: 11, opacity: 0.8 }}>{item.timestamp}</div>
                                </div>
                                <div style={{ display: 'flex', gap: 6 }}>
                                    <button
                                        onClick={() => copyAgain(item.branch)}
                                        style={{
                                            backgroundColor: theme.buttonCopy,
                                            color: 'white',
                                            border: 'none',
                                            borderRadius: 4,
                                            padding: '4px 6px',
                                            cursor: 'pointer'
                                        }}
                                        title="Copy branch"
                                    >
                                        📋
                                    </button>
                                    <button
                                        onClick={() => openJira(item.jiraLink)}
                                        style={{
                                            backgroundColor: theme.buttonJira,
                                            color: 'white',
                                            border: 'none',
                                            borderRadius: 4,
                                            padding: '4px 6px',
                                            cursor: 'pointer'
                                        }}
                                        title="Open Jira"
                                    >
                                        🔗
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

const root = createRoot(document.getElementById('root'));
root.render(<App />);
