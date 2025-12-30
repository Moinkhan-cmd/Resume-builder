// ============================================
// Smart Resume Builder - Main JavaScript
// ============================================

// State Management
const state = {
    currentTemplate: 'template1',
    theme: 'light',
    autoSaveTimeout: null,
    resumeData: {
        personalDetails: {
            fullName: '',
            jobTitle: '',
            email: '',
            phone: '',
            location: ''
        },
        summary: '',
        skills: [],
        experience: [],
        education: [],
        projects: [],
        certifications: [],
        languages: [],
        socialLinks: {
            linkedin: '',
            github: '',
            portfolio: ''
        }
    }
};

// ============================================
// Security Functions
// ============================================
/**
 * Sanitize input to prevent XSS attacks
 */
function sanitizeInput(input) {
    if (typeof input !== 'string') return '';
    const div = document.createElement('div');
    div.textContent = input;
    return div.innerHTML;
}

/**
 * Validate URL format
 */
function isValidURL(url) {
    if (!url || url.trim() === '') return true; // Empty URLs are valid (optional fields)
    try {
        // If URL doesn't start with http:// or https://, add https://
        let urlToCheck = url.trim();
        if (!urlToCheck.match(/^https?:\/\//i)) {
            urlToCheck = 'https://' + urlToCheck;
        }
        const urlObj = new URL(urlToCheck);
        // Only allow http and https protocols
        return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
    } catch {
        return false;
    }
}

/**
 * Sanitize and validate URL - automatically adds https:// if missing
 */
function sanitizeURL(url) {
    if (!url || url.trim() === '') return '';
    const trimmed = url.trim();
    
    // If URL doesn't start with http:// or https://, add https://
    let finalURL = trimmed;
    if (!trimmed.match(/^https?:\/\//i)) {
        finalURL = 'https://' + trimmed;
    }
    
    // Validate the URL
    if (!isValidURL(trimmed)) {
        // Only show error if it's truly invalid (not just missing protocol)
        try {
            new URL(finalURL);
        } catch {
            showToast('Invalid URL format. Please enter a valid URL.', 'error');
            return '';
        }
    }
    
    return finalURL;
}

/**
 * Validate email format
 */
function isValidEmail(email) {
    if (!email || email.trim() === '') return false;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Sanitize text input (remove potentially dangerous characters)
 */
function sanitizeText(text) {
    if (typeof text !== 'string') return '';
    // Remove script tags and event handlers
    return text
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
        .replace(/on\w+\s*=\s*["'][^"']*["']/gi, '')
        .trim();
}

// ============================================
// Initialization
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

/**
 * Initialize the application
 */
function initializeApp() {
    loadSavedData();
    setupEventListeners();
    initializeDynamicSections();
    updatePreview();
    applyTheme();
    updateResumeScore();
    updateSummaryCount();
}

// ============================================
// Event Listeners Setup
// ============================================
/**
 * Set up all event listeners
 */
function setupEventListeners() {
    // Theme toggle
    const themeToggle = document.getElementById('themeToggle');
    themeToggle.addEventListener('click', toggleTheme);

    // Template switcher
    const templateSelect = document.getElementById('templateSelect');
    templateSelect.addEventListener('change', (e) => {
        state.currentTemplate = e.target.value;
        saveToLocalStorage();
        updatePreview();
    });

    // Personal details inputs
    const personalInputs = ['fullName', 'jobTitle', 'email', 'phone', 'location'];
    personalInputs.forEach(id => {
        const input = document.getElementById(id);
        if (input) {
            input.addEventListener('input', handlePersonalDetailsChange);
        }
    });

    // Summary with character count
    const summaryInput = document.getElementById('summary');
    if (summaryInput) {
        summaryInput.addEventListener('input', () => {
            handleSummaryChange();
            updateSummaryCount();
        });
    }

    // Skills
    const skillsInput = document.getElementById('skills');
    if (skillsInput) {
        skillsInput.addEventListener('input', handleSkillsChange);
    }

    // Social links - validate on blur, update on input
    const socialInputs = ['linkedin', 'github', 'portfolio'];
    socialInputs.forEach(id => {
        const input = document.getElementById(id);
        if (input) {
            input.addEventListener('input', handleSocialLinksInput);
            input.addEventListener('blur', handleSocialLinksBlur);
        }
    });

    // Add buttons
    document.getElementById('addExperience').addEventListener('click', () => addExperienceEntry());
    document.getElementById('addEducation').addEventListener('click', () => addEducationEntry());
    document.getElementById('addProject').addEventListener('click', () => addProjectEntry());
    document.getElementById('addCertification').addEventListener('click', () => addCertificationEntry());
    document.getElementById('addLanguage').addEventListener('click', () => addLanguageEntry());

    // Import/Export
    document.getElementById('importBtn').addEventListener('click', () => {
        document.getElementById('importFile').click();
    });
    document.getElementById('importFile').addEventListener('change', handleImport);
    document.getElementById('exportBtn').addEventListener('click', handleExport);

    // PDF download and Print
    document.getElementById('downloadPDF').addEventListener('click', downloadPDF);
    document.getElementById('printBtn').addEventListener('click', printResume);

    // Form validation
    const form = document.querySelector('.form-section');
    const requiredInputs = form.querySelectorAll('input[required]');
    requiredInputs.forEach(input => {
        input.addEventListener('blur', validateField);
    });
}

// ============================================
// Theme Management
// ============================================
/**
 * Toggle between light and dark theme
 */
function toggleTheme() {
    state.theme = state.theme === 'light' ? 'dark' : 'light';
    applyTheme();
    saveToLocalStorage();
}

/**
 * Apply the current theme
 */
function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
    const themeIcon = document.getElementById('themeIcon');
    themeIcon.textContent = state.theme === 'light' ? '🌙' : '☀️';
}

// ============================================
// LocalStorage Management
// ============================================
/**
 * Save all data to localStorage with debouncing
 */
function debouncedSave() {
    // Clear existing timeout
    if (state.autoSaveTimeout) {
        clearTimeout(state.autoSaveTimeout);
    }
    
    // Show saving indicator
    showAutoSaveIndicator('saving');
    
    // Set new timeout
    state.autoSaveTimeout = setTimeout(() => {
        saveToLocalStorage();
        showAutoSaveIndicator('saved');
    }, 500);
}

/**
 * Save all data to localStorage
 */
function saveToLocalStorage() {
    try {
        const dataToSave = {
            theme: state.theme,
            currentTemplate: state.currentTemplate,
            resumeData: state.resumeData
        };
        localStorage.setItem('resumeBuilderData', JSON.stringify(dataToSave));
    } catch (error) {
        console.error('Error saving to localStorage:', error);
        showToast('Failed to save data. Storage may be full.', 'error');
    }
}

/**
 * Show auto-save indicator
 */
function showAutoSaveIndicator(status) {
    const indicator = document.getElementById('autoSaveIndicator');
    if (!indicator) return;
    
    indicator.classList.remove('saving', 'show');
    
    if (status === 'saving') {
        indicator.classList.add('saving', 'show');
        indicator.querySelector('.save-text').textContent = 'Saving...';
    } else if (status === 'saved') {
        indicator.classList.add('show');
        indicator.querySelector('.save-text').textContent = 'Saved';
        setTimeout(() => {
            indicator.classList.remove('show');
        }, 2000);
    }
}

/**
 * Load saved data from localStorage
 */
function loadSavedData() {
    const savedData = localStorage.getItem('resumeBuilderData');
    if (savedData) {
        try {
            const parsed = JSON.parse(savedData);
            
            // Restore theme
            if (parsed.theme) {
                state.theme = parsed.theme;
            }
            
            // Restore template
            if (parsed.currentTemplate) {
                state.currentTemplate = parsed.currentTemplate;
                document.getElementById('templateSelect').value = parsed.currentTemplate;
            }
            
            // Restore resume data
            if (parsed.resumeData) {
                state.resumeData = parsed.resumeData;
                populateForm();
            }
        } catch (error) {
            console.error('Error loading saved data:', error);
        }
    }
}

/**
 * Populate form with saved data
 */
function populateForm() {
    const data = state.resumeData;
    
    // Personal details
    document.getElementById('fullName').value = data.personalDetails.fullName || '';
    document.getElementById('jobTitle').value = data.personalDetails.jobTitle || '';
    document.getElementById('email').value = data.personalDetails.email || '';
    document.getElementById('phone').value = data.personalDetails.phone || '';
    document.getElementById('location').value = data.personalDetails.location || '';
    
    // Summary
    document.getElementById('summary').value = data.summary || '';
    
    // Skills
    document.getElementById('skills').value = data.skills.join(', ') || '';
    updateSkillsPreview();
    
    // Social links
    document.getElementById('linkedin').value = data.socialLinks.linkedin || '';
    document.getElementById('github').value = data.socialLinks.github || '';
    document.getElementById('portfolio').value = data.socialLinks.portfolio || '';
    
    // Experience
    data.experience.forEach((exp, index) => {
        addExperienceEntry(exp);
    });
    
    // Education
    data.education.forEach((edu, index) => {
        addEducationEntry(edu);
    });
    
    // Projects
    data.projects.forEach((proj, index) => {
        addProjectEntry(proj);
    });
    
    // Certifications
    if (data.certifications) {
        data.certifications.forEach((cert, index) => {
            addCertificationEntry(cert);
        });
    }
    
    // Languages
    if (data.languages) {
        data.languages.forEach((lang, index) => {
            addLanguageEntry(lang);
        });
    }
}

// ============================================
// Form Input Handlers
// ============================================
/**
 * Handle personal details input changes
 */
function handlePersonalDetailsChange(e) {
    const field = e.target.id;
    let value = sanitizeText(e.target.value);
    
    // Special validation for email
    if (field === 'email' && value && !isValidEmail(value)) {
        e.target.style.borderColor = '#ef4444';
        return;
    } else {
        e.target.style.borderColor = '';
    }
    
    state.resumeData.personalDetails[field] = value;
    debouncedSave();
    updatePreview();
    updateResumeScore();
}

/**
 * Handle summary input changes
 */
function handleSummaryChange() {
    const summaryInput = document.getElementById('summary');
    state.resumeData.summary = sanitizeText(summaryInput.value);
    debouncedSave();
    updatePreview();
    updateResumeScore();
}

/**
 * Update summary character count
 */
function updateSummaryCount() {
    const summaryInput = document.getElementById('summary');
    const countElement = document.getElementById('summaryCount');
    if (summaryInput && countElement) {
        const count = summaryInput.value.length;
        const maxLength = summaryInput.getAttribute('maxlength') || 500;
        countElement.textContent = `${count} / ${maxLength}`;
        if (count > maxLength * 0.9) {
            countElement.style.color = '#ef4444';
        } else {
            countElement.style.color = 'var(--text-muted)';
        }
    }
}

/**
 * Handle skills input changes
 */
function handleSkillsChange(e) {
    const skillsString = e.target.value;
    state.resumeData.skills = skillsString
        .split(',')
        .map(skill => sanitizeText(skill.trim()))
        .filter(skill => skill.length > 0);
    updateSkillsPreview();
    debouncedSave();
    updatePreview();
    updateResumeScore();
}

/**
 * Update skills preview tags
 */
function updateSkillsPreview() {
    const preview = document.getElementById('skillsPreview');
    preview.innerHTML = '';
    state.resumeData.skills.forEach(skill => {
        const tag = document.createElement('span');
        tag.className = 'skill-tag';
        tag.textContent = skill;
        preview.appendChild(tag);
    });
}

/**
 * Handle social links input changes (while typing - no validation)
 */
function handleSocialLinksInput(e) {
    const field = e.target.id;
    const value = e.target.value.trim();
    // Store raw value while typing
    state.resumeData.socialLinks[field] = value;
    debouncedSave();
    updatePreview();
    updateResumeScore();
}

/**
 * Handle social links blur (validate and format on focus loss)
 */
function handleSocialLinksBlur(e) {
    const field = e.target.id;
    const value = e.target.value.trim();
    
    if (!value) {
        state.resumeData.socialLinks[field] = '';
        debouncedSave();
        return;
    }
    
    // Format and validate URL
    let finalURL = value;
    if (!value.match(/^https?:\/\//i)) {
        finalURL = 'https://' + value;
    }
    
    // Validate URL
    try {
        new URL(finalURL);
        // Valid URL - update with formatted version
        state.resumeData.socialLinks[field] = finalURL;
        e.target.value = finalURL;
        e.target.style.borderColor = ''; // Clear error styling
        debouncedSave();
        updatePreview();
        updateResumeScore();
    } catch {
        // Invalid URL - show error but keep user's input
        e.target.style.borderColor = '#ef4444';
        showToast('Invalid URL format. Please enter a valid URL (e.g., linkedin.com/in/username)', 'error');
    }
}

// ============================================
// Dynamic Sections Management
// ============================================
/**
 * Initialize dynamic sections
 */
function initializeDynamicSections() {
    // Initialize arrays if they don't exist
    if (!state.resumeData.certifications) {
        state.resumeData.certifications = [];
    }
    if (!state.resumeData.languages) {
        state.resumeData.languages = [];
    }
    
    // Add initial empty entries if none exist
    if (state.resumeData.experience.length === 0) {
        addExperienceEntry();
    }
    if (state.resumeData.education.length === 0) {
        addEducationEntry();
    }
}

/**
 * Add a new experience entry
 */
function addExperienceEntry(data = null) {
    const container = document.getElementById('experienceContainer');
    const index = state.resumeData.experience.length;
    
    const entry = data || {
        company: '',
        role: '',
        duration: '',
        description: ''
    };
    
    state.resumeData.experience.push(entry);
    
    const entryDiv = createExperienceEntry(index, entry);
    container.appendChild(entryDiv);
    
    saveToLocalStorage();
    updatePreview();
}

/**
 * Create experience entry HTML
 */
function createExperienceEntry(index, data) {
    const div = document.createElement('div');
    div.className = 'dynamic-entry';
    div.innerHTML = `
        <button type="button" class="btn-remove" onclick="removeExperienceEntry(${index})">Remove</button>
        <button type="button" class="btn-duplicate" onclick="duplicateExperienceEntry(${index})" title="Duplicate">📋</button>
        <div class="form-field">
            <label>Company *</label>
            <input type="text" class="exp-company" value="${escapeHtml(data.company || '')}" 
                   oninput="updateExperienceEntry(${index}, 'company', this.value)">
        </div>
        <div class="form-row">
            <div class="form-field">
                <label>Role *</label>
                <input type="text" class="exp-role" value="${escapeHtml(data.role || '')}" 
                       oninput="updateExperienceEntry(${index}, 'role', this.value)">
            </div>
            <div class="form-field">
                <label>Duration</label>
                <input type="text" class="exp-duration" value="${escapeHtml(data.duration || '')}" 
                       placeholder="e.g., Jan 2020 - Present"
                       oninput="updateExperienceEntry(${index}, 'duration', this.value)">
            </div>
        </div>
        <div class="form-field">
            <label>Description</label>
            <textarea class="exp-description" rows="3" 
                      oninput="updateExperienceEntry(${index}, 'description', this.value)">${escapeHtml(data.description || '')}</textarea>
        </div>
    `;
    return div;
}

/**
 * Update experience entry
 */
function updateExperienceEntry(index, field, value) {
    if (state.resumeData.experience[index]) {
        state.resumeData.experience[index][field] = sanitizeText(value);
        debouncedSave();
        updatePreview();
        updateResumeScore();
    }
}

/**
 * Remove experience entry
 */
function removeExperienceEntry(index) {
    state.resumeData.experience.splice(index, 1);
    debouncedSave();
    renderExperienceEntries();
    updatePreview();
    updateResumeScore();
}

/**
 * Re-render all experience entries
 */
function renderExperienceEntries() {
    const container = document.getElementById('experienceContainer');
    container.innerHTML = '';
    state.resumeData.experience.forEach((exp, index) => {
        const entryDiv = createExperienceEntry(index, exp);
        container.appendChild(entryDiv);
    });
}

/**
 * Add a new education entry
 */
function addEducationEntry(data = null) {
    const container = document.getElementById('educationContainer');
    const index = state.resumeData.education.length;
    
    const entry = data || {
        degree: '',
        institution: '',
        year: ''
    };
    
    state.resumeData.education.push(entry);
    
    const entryDiv = createEducationEntry(index, entry);
    container.appendChild(entryDiv);
    
    saveToLocalStorage();
    updatePreview();
}

/**
 * Create education entry HTML
 */
function createEducationEntry(index, data) {
    const div = document.createElement('div');
    div.className = 'dynamic-entry';
    div.innerHTML = `
        <button type="button" class="btn-remove" onclick="removeEducationEntry(${index})">Remove</button>
        <button type="button" class="btn-duplicate" onclick="duplicateEducationEntry(${index})" title="Duplicate">📋</button>
        <div class="form-row">
            <div class="form-field">
                <label>Degree *</label>
                <input type="text" class="edu-degree" value="${escapeHtml(data.degree || '')}" 
                       oninput="updateEducationEntry(${index}, 'degree', this.value)">
            </div>
            <div class="form-field">
                <label>Institution *</label>
                <input type="text" class="edu-institution" value="${escapeHtml(data.institution || '')}" 
                       oninput="updateEducationEntry(${index}, 'institution', this.value)">
            </div>
        </div>
        <div class="form-field">
            <label>Year</label>
            <input type="text" class="edu-year" value="${escapeHtml(data.year || '')}" 
                   placeholder="e.g., 2020"
                   oninput="updateEducationEntry(${index}, 'year', this.value)">
        </div>
    `;
    return div;
}

/**
 * Update education entry
 */
function updateEducationEntry(index, field, value) {
    if (state.resumeData.education[index]) {
        state.resumeData.education[index][field] = sanitizeText(value);
        debouncedSave();
        updatePreview();
        updateResumeScore();
    }
}

/**
 * Remove education entry
 */
function removeEducationEntry(index) {
    state.resumeData.education.splice(index, 1);
    debouncedSave();
    renderEducationEntries();
    updatePreview();
    updateResumeScore();
}

/**
 * Re-render all education entries
 */
function renderEducationEntries() {
    const container = document.getElementById('educationContainer');
    container.innerHTML = '';
    state.resumeData.education.forEach((edu, index) => {
        const entryDiv = createEducationEntry(index, edu);
        container.appendChild(entryDiv);
    });
}

/**
 * Add a new project entry
 */
function addProjectEntry(data = null) {
    const container = document.getElementById('projectsContainer');
    const index = state.resumeData.projects.length;
    
    const entry = data || {
        title: '',
        description: '',
        techStack: ''
    };
    
    state.resumeData.projects.push(entry);
    
    const entryDiv = createProjectEntry(index, entry);
    container.appendChild(entryDiv);
    
    saveToLocalStorage();
    updatePreview();
}

/**
 * Create project entry HTML
 */
function createProjectEntry(index, data) {
    const div = document.createElement('div');
    div.className = 'dynamic-entry';
    div.innerHTML = `
        <button type="button" class="btn-remove" onclick="removeProjectEntry(${index})">Remove</button>
        <button type="button" class="btn-duplicate" onclick="duplicateProjectEntry(${index})" title="Duplicate">📋</button>
        <div class="form-field">
            <label>Project Title</label>
            <input type="text" class="proj-title" value="${escapeHtml(data.title || '')}" 
                   oninput="updateProjectEntry(${index}, 'title', this.value)">
        </div>
        <div class="form-field">
            <label>Description</label>
            <textarea class="proj-description" rows="3" 
                      oninput="updateProjectEntry(${index}, 'description', this.value)">${escapeHtml(data.description || '')}</textarea>
        </div>
        <div class="form-field">
            <label>Tech Stack</label>
            <input type="text" class="proj-tech" value="${escapeHtml(data.techStack || '')}" 
                   placeholder="e.g., React, Node.js, MongoDB"
                   oninput="updateProjectEntry(${index}, 'techStack', this.value)">
        </div>
    `;
    return div;
}

/**
 * Update project entry
 */
function updateProjectEntry(index, field, value) {
    if (state.resumeData.projects[index]) {
        state.resumeData.projects[index][field] = sanitizeText(value);
        debouncedSave();
        updatePreview();
        updateResumeScore();
    }
}

/**
 * Remove project entry
 */
function removeProjectEntry(index) {
    state.resumeData.projects.splice(index, 1);
    debouncedSave();
    renderProjectEntries();
    updatePreview();
    updateResumeScore();
}

/**
 * Re-render all project entries
 */
function renderProjectEntries() {
    const container = document.getElementById('projectsContainer');
    container.innerHTML = '';
    state.resumeData.projects.forEach((proj, index) => {
        const entryDiv = createProjectEntry(index, proj);
        container.appendChild(entryDiv);
    });
}

// ============================================
// Certifications Management
// ============================================
function addCertificationEntry(data = null) {
    const container = document.getElementById('certificationsContainer');
    const index = state.resumeData.certifications.length;
    
    const entry = data || {
        name: '',
        issuer: '',
        date: '',
        credentialId: ''
    };
    
    state.resumeData.certifications.push(entry);
    
    const entryDiv = createCertificationEntry(index, entry);
    container.appendChild(entryDiv);
    
    debouncedSave();
    updatePreview();
}

function createCertificationEntry(index, data) {
    const div = document.createElement('div');
    div.className = 'dynamic-entry';
    div.innerHTML = `
        <button type="button" class="btn-remove" onclick="removeCertificationEntry(${index})">Remove</button>
        <button type="button" class="btn-duplicate" onclick="duplicateCertificationEntry(${index})" title="Duplicate">📋</button>
        <div class="form-row">
            <div class="form-field">
                <label>Certification Name *</label>
                <input type="text" class="cert-name" value="${escapeHtml(data.name || '')}" 
                       oninput="updateCertificationEntry(${index}, 'name', this.value)">
            </div>
            <div class="form-field">
                <label>Issuing Organization</label>
                <input type="text" class="cert-issuer" value="${escapeHtml(data.issuer || '')}" 
                       oninput="updateCertificationEntry(${index}, 'issuer', this.value)">
            </div>
        </div>
        <div class="form-row">
            <div class="form-field">
                <label>Date</label>
                <input type="text" class="cert-date" value="${escapeHtml(data.date || '')}" 
                       placeholder="e.g., Jan 2023"
                       oninput="updateCertificationEntry(${index}, 'date', this.value)">
            </div>
            <div class="form-field">
                <label>Credential ID</label>
                <input type="text" class="cert-id" value="${escapeHtml(data.credentialId || '')}" 
                       placeholder="Optional"
                       oninput="updateCertificationEntry(${index}, 'credentialId', this.value)">
            </div>
        </div>
    `;
    return div;
}

function updateCertificationEntry(index, field, value) {
    if (state.resumeData.certifications[index]) {
        state.resumeData.certifications[index][field] = sanitizeText(value);
        debouncedSave();
        updatePreview();
    }
}

function removeCertificationEntry(index) {
    state.resumeData.certifications.splice(index, 1);
    debouncedSave();
    renderCertificationEntries();
    updatePreview();
}

function duplicateCertificationEntry(index) {
    const original = {...state.resumeData.certifications[index]};
    addCertificationEntry(original);
    showToast('Certification duplicated', 'success');
}

function renderCertificationEntries() {
    const container = document.getElementById('certificationsContainer');
    container.innerHTML = '';
    state.resumeData.certifications.forEach((cert, index) => {
        const entryDiv = createCertificationEntry(index, cert);
        container.appendChild(entryDiv);
    });
}

// ============================================
// Languages Management
// ============================================
function addLanguageEntry(data = null) {
    const container = document.getElementById('languagesContainer');
    const index = state.resumeData.languages.length;
    
    const entry = data || {
        language: '',
        proficiency: 'Native'
    };
    
    state.resumeData.languages.push(entry);
    
    const entryDiv = createLanguageEntry(index, entry);
    container.appendChild(entryDiv);
    
    debouncedSave();
    updatePreview();
}

function createLanguageEntry(index, data) {
    const div = document.createElement('div');
    div.className = 'dynamic-entry';
    div.innerHTML = `
        <button type="button" class="btn-remove" onclick="removeLanguageEntry(${index})">Remove</button>
        <button type="button" class="btn-duplicate" onclick="duplicateLanguageEntry(${index})" title="Duplicate">📋</button>
        <div class="form-row">
            <div class="form-field">
                <label>Language *</label>
                <input type="text" class="lang-name" value="${escapeHtml(data.language || '')}" 
                       oninput="updateLanguageEntry(${index}, 'language', this.value)">
            </div>
            <div class="form-field">
                <label>Proficiency Level</label>
                <select class="lang-proficiency" onchange="updateLanguageEntry(${index}, 'proficiency', this.value)">
                    <option value="Native" ${data.proficiency === 'Native' ? 'selected' : ''}>Native</option>
                    <option value="Fluent" ${data.proficiency === 'Fluent' ? 'selected' : ''}>Fluent</option>
                    <option value="Advanced" ${data.proficiency === 'Advanced' ? 'selected' : ''}>Advanced</option>
                    <option value="Intermediate" ${data.proficiency === 'Intermediate' ? 'selected' : ''}>Intermediate</option>
                    <option value="Basic" ${data.proficiency === 'Basic' ? 'selected' : ''}>Basic</option>
                </select>
            </div>
        </div>
    `;
    return div;
}

function updateLanguageEntry(index, field, value) {
    if (state.resumeData.languages[index]) {
        state.resumeData.languages[index][field] = sanitizeText(value);
        debouncedSave();
        updatePreview();
    }
}

function removeLanguageEntry(index) {
    state.resumeData.languages.splice(index, 1);
    debouncedSave();
    renderLanguageEntries();
    updatePreview();
}

function duplicateLanguageEntry(index) {
    const original = {...state.resumeData.languages[index]};
    addLanguageEntry(original);
    showToast('Language duplicated', 'success');
}

function renderLanguageEntries() {
    const container = document.getElementById('languagesContainer');
    container.innerHTML = '';
    state.resumeData.languages.forEach((lang, index) => {
        const entryDiv = createLanguageEntry(index, lang);
        container.appendChild(entryDiv);
    });
}

// ============================================
// Import/Export Functions
// ============================================
function handleExport() {
    try {
        const dataToExport = {
            version: '1.0',
            exportDate: new Date().toISOString(),
            resumeData: state.resumeData,
            template: state.currentTemplate,
            theme: state.theme
        };
        
        const json = JSON.stringify(dataToExport, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `resume_${state.resumeData.personalDetails.fullName || 'export'}_${Date.now()}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        showToast('Resume exported successfully', 'success');
    } catch (error) {
        console.error('Export error:', error);
        showToast('Failed to export resume', 'error');
    }
}

function handleImport(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const imported = JSON.parse(e.target.result);
            
            // Validate imported data structure
            if (!imported.resumeData) {
                throw new Error('Invalid file format');
            }
            
            // Sanitize imported data
            state.resumeData = sanitizeImportedData(imported.resumeData);
            
            if (imported.template) {
                state.currentTemplate = imported.template;
                document.getElementById('templateSelect').value = imported.template;
            }
            
            if (imported.theme) {
                state.theme = imported.theme;
                applyTheme();
            }
            
            populateForm();
            updatePreview();
            updateResumeScore();
            
            showToast('Resume imported successfully', 'success');
        } catch (error) {
            console.error('Import error:', error);
            showToast('Failed to import resume. Invalid file format.', 'error');
        }
    };
    reader.readAsText(file);
    event.target.value = ''; // Reset file input
}

function sanitizeImportedData(data) {
    // Deep sanitize all text fields
    const sanitized = {
        personalDetails: {
            fullName: sanitizeText(data.personalDetails?.fullName || ''),
            jobTitle: sanitizeText(data.personalDetails?.jobTitle || ''),
            email: sanitizeText(data.personalDetails?.email || ''),
            phone: sanitizeText(data.personalDetails?.phone || ''),
            location: sanitizeText(data.personalDetails?.location || '')
        },
        summary: sanitizeText(data.summary || ''),
        skills: (data.skills || []).map(s => sanitizeText(s)),
        experience: (data.experience || []).map(exp => ({
            company: sanitizeText(exp.company || ''),
            role: sanitizeText(exp.role || ''),
            duration: sanitizeText(exp.duration || ''),
            description: sanitizeText(exp.description || '')
        })),
        education: (data.education || []).map(edu => ({
            degree: sanitizeText(edu.degree || ''),
            institution: sanitizeText(edu.institution || ''),
            year: sanitizeText(edu.year || '')
        })),
        projects: (data.projects || []).map(proj => ({
            title: sanitizeText(proj.title || ''),
            description: sanitizeText(proj.description || ''),
            techStack: sanitizeText(proj.techStack || '')
        })),
        certifications: (data.certifications || []).map(cert => ({
            name: sanitizeText(cert.name || ''),
            issuer: sanitizeText(cert.issuer || ''),
            date: sanitizeText(cert.date || ''),
            credentialId: sanitizeText(cert.credentialId || '')
        })),
        languages: (data.languages || []).map(lang => ({
            language: sanitizeText(lang.language || ''),
            proficiency: sanitizeText(lang.proficiency || 'Native')
        })),
        socialLinks: {
            linkedin: sanitizeURL(data.socialLinks?.linkedin || ''),
            github: sanitizeURL(data.socialLinks?.github || ''),
            portfolio: sanitizeURL(data.socialLinks?.portfolio || '')
        }
    };
    
    return sanitized;
}

// ============================================
// Duplicate Functions for Existing Entries
// ============================================
function duplicateExperienceEntry(index) {
    const original = {...state.resumeData.experience[index]};
    addExperienceEntry(original);
    showToast('Experience entry duplicated', 'success');
}

function duplicateEducationEntry(index) {
    const original = {...state.resumeData.education[index]};
    addEducationEntry(original);
    showToast('Education entry duplicated', 'success');
}

function duplicateProjectEntry(index) {
    const original = {...state.resumeData.projects[index]};
    addProjectEntry(original);
    showToast('Project entry duplicated', 'success');
}

// ============================================
// Resume Score Calculator
// ============================================
function updateResumeScore() {
    const scoreElement = document.getElementById('resumeScore');
    if (!scoreElement) return;
    
    let score = 0;
    const data = state.resumeData;
    
    // Personal details (20 points)
    if (data.personalDetails.fullName) score += 5;
    if (data.personalDetails.email && isValidEmail(data.personalDetails.email)) score += 5;
    if (data.personalDetails.jobTitle) score += 5;
    if (data.personalDetails.phone) score += 3;
    if (data.personalDetails.location) score += 2;
    
    // Summary (15 points)
    if (data.summary) {
        if (data.summary.length >= 100) score += 15;
        else if (data.summary.length >= 50) score += 10;
        else score += 5;
    }
    
    // Skills (15 points)
    if (data.skills.length >= 10) score += 15;
    else if (data.skills.length >= 5) score += 10;
    else if (data.skills.length > 0) score += 5;
    
    // Experience (25 points)
    if (data.experience.length >= 3) score += 25;
    else if (data.experience.length >= 2) score += 18;
    else if (data.experience.length >= 1) score += 10;
    
    // Education (10 points)
    if (data.education.length >= 2) score += 10;
    else if (data.education.length >= 1) score += 5;
    
    // Projects (10 points)
    if (data.projects.length >= 3) score += 10;
    else if (data.projects.length >= 2) score += 7;
    else if (data.projects.length >= 1) score += 4;
    
    // Certifications (5 points)
    if (data.certifications && data.certifications.length > 0) score += 5;
    
    // Languages (5 points)
    if (data.languages && data.languages.length > 0) score += 5;
    
    // Social links (5 points)
    let socialCount = 0;
    if (data.socialLinks.linkedin) socialCount++;
    if (data.socialLinks.github) socialCount++;
    if (data.socialLinks.portfolio) socialCount++;
    score += Math.min(socialCount * 2, 5);
    
    const percentage = Math.min(score, 100);
    scoreElement.querySelector('.score-value').textContent = `${percentage}%`;
    
    // Update color based on score
    if (percentage >= 80) {
        scoreElement.style.borderColor = '#10b981';
    } else if (percentage >= 60) {
        scoreElement.style.borderColor = '#f59e0b';
    } else {
        scoreElement.style.borderColor = '#ef4444';
    }
}

// ============================================
// Toast Notification System
// ============================================
function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    if (!toast) return;
    
    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// ============================================
// Print Function
// ============================================
function printResume() {
    window.print();
}

// ============================================
// Preview Generation
// ============================================
/**
 * Update the resume preview
 */
function updatePreview() {
    const preview = document.getElementById('resumePreview');
    const template = state.currentTemplate;
    
    // Set template class on preview container
    preview.className = `resume-preview ${template}`;
    
    preview.innerHTML = generateResumeHTML();
}

/**
 * Generate resume HTML based on current template
 */
function generateResumeHTML() {
    const data = state.resumeData;
    const template = state.currentTemplate;
    
    switch(template) {
        case 'template1':
            return generateTemplate1(data);
        case 'template2':
            return generateTemplate2(data);
        case 'template3':
            return generateTemplate3(data);
        case 'template4':
            return generateTemplate4(data);
        default:
            return generateTemplate1(data);
    }
}

/**
 * Generate Template 1 (Classic) HTML
 */
function generateTemplate1(data) {
    let html = `
        <div class="resume-header">
            <div class="resume-name">${escapeHtml(data.personalDetails.fullName) || 'Your Name'}</div>
            <div class="resume-title">${escapeHtml(data.personalDetails.jobTitle) || 'Job Title'}</div>
            <div class="resume-contact">
                ${data.personalDetails.email ? `<span>📧 ${escapeHtml(data.personalDetails.email)}</span>` : ''}
                ${data.personalDetails.phone ? `<span>📞 ${escapeHtml(data.personalDetails.phone)}</span>` : ''}
                ${data.personalDetails.location ? `<span>📍 ${escapeHtml(data.personalDetails.location)}</span>` : ''}
            </div>
            ${generateSocialLinks(data.socialLinks)}
        </div>
    `;
    
    // Summary
    if (data.summary) {
        html += `
            <div class="resume-section">
                <div class="section-title">Summary</div>
                <div class="section-content">
                    <div class="entry-description">${escapeHtml(data.summary)}</div>
                </div>
            </div>
        `;
    }
    
    // Skills
    if (data.skills.length > 0) {
        html += `
            <div class="resume-section">
                <div class="section-title">Skills</div>
                <div class="section-content">
                    <div class="skills-list">
                        ${data.skills.map(skill => `<span class="skill-item">${escapeHtml(skill)}</span>`).join('')}
                    </div>
                </div>
            </div>
        `;
    }
    
    // Experience
    if (data.experience.length > 0 && data.experience.some(exp => exp.company || exp.role)) {
        html += `
            <div class="resume-section">
                <div class="section-title">Experience</div>
                <div class="section-content">
                    ${data.experience.map(exp => {
                        if (!exp.company && !exp.role) return '';
                        return `
                            <div class="entry-item">
                                <div class="entry-header">
                                    <div>
                                        <div class="entry-title">${escapeHtml(exp.role || 'Role')}</div>
                                        <div class="entry-subtitle">${escapeHtml(exp.company || 'Company')}</div>
                                    </div>
                                    ${exp.duration ? `<div class="entry-date">${escapeHtml(exp.duration)}</div>` : ''}
                                </div>
                                ${exp.description ? `<div class="entry-description">${escapeHtml(exp.description)}</div>` : ''}
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }
    
    // Education
    if (data.education.length > 0 && data.education.some(edu => edu.degree || edu.institution)) {
        html += `
            <div class="resume-section">
                <div class="section-title">Education</div>
                <div class="section-content">
                    ${data.education.map(edu => {
                        if (!edu.degree && !edu.institution) return '';
                        return `
                            <div class="entry-item">
                                <div class="entry-header">
                                    <div>
                                        <div class="entry-title">${escapeHtml(edu.degree || 'Degree')}</div>
                                        <div class="entry-subtitle">${escapeHtml(edu.institution || 'Institution')}</div>
                                    </div>
                                    ${edu.year ? `<div class="entry-date">${escapeHtml(edu.year)}</div>` : ''}
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }
    
    // Projects
    if (data.projects.length > 0 && data.projects.some(proj => proj.title || proj.description)) {
        html += `
            <div class="resume-section">
                <div class="section-title">Projects</div>
                <div class="section-content">
                    ${data.projects.map(proj => {
                        if (!proj.title && !proj.description) return '';
                        return `
                            <div class="entry-item">
                                <div class="entry-header">
                                    <div class="entry-title">${escapeHtml(proj.title || 'Project Title')}</div>
                                    ${proj.techStack ? `<div class="entry-date">${escapeHtml(proj.techStack)}</div>` : ''}
                                </div>
                                ${proj.description ? `<div class="entry-description">${escapeHtml(proj.description)}</div>` : ''}
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }
    
    // Certifications
    if (data.certifications && data.certifications.length > 0 && data.certifications.some(cert => cert.name)) {
        html += `
            <div class="resume-section">
                <div class="section-title">Certifications</div>
                <div class="section-content">
                    ${data.certifications.map(cert => {
                        if (!cert.name) return '';
                        return `
                            <div class="entry-item">
                                <div class="entry-header">
                                    <div>
                                        <div class="entry-title">${escapeHtml(cert.name)}</div>
                                        <div class="entry-subtitle">${escapeHtml(cert.issuer || '')}</div>
                                    </div>
                                    ${cert.date ? `<div class="entry-date">${escapeHtml(cert.date)}</div>` : ''}
                                </div>
                                ${cert.credentialId ? `<div class="entry-description">Credential ID: ${escapeHtml(cert.credentialId)}</div>` : ''}
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }
    
    // Languages
    if (data.languages && data.languages.length > 0 && data.languages.some(lang => lang.language)) {
        html += `
            <div class="resume-section">
                <div class="section-title">Languages</div>
                <div class="section-content">
                    <div class="skills-list">
                        ${data.languages.map(lang => {
                            if (!lang.language) return '';
                            return `<span class="skill-item">${escapeHtml(lang.language)} - ${escapeHtml(lang.proficiency || 'Native')}</span>`;
                        }).join('')}
                    </div>
                </div>
            </div>
        `;
    }
    
    return html;
}

/**
 * Generate Template 2 (Modern) HTML
 */
function generateTemplate2(data) {
    let html = `
        <div class="resume-header">
            <div>
                <div class="resume-name">${escapeHtml(data.personalDetails.fullName) || 'Your Name'}</div>
                <div class="resume-title">${escapeHtml(data.personalDetails.jobTitle) || 'Job Title'}</div>
            </div>
            <div class="resume-contact">
                ${data.personalDetails.email ? `<div class="contact-item">📧 ${escapeHtml(data.personalDetails.email)}</div>` : ''}
                ${data.personalDetails.phone ? `<div class="contact-item">📞 ${escapeHtml(data.personalDetails.phone)}</div>` : ''}
                ${data.personalDetails.location ? `<div class="contact-item">📍 ${escapeHtml(data.personalDetails.location)}</div>` : ''}
                ${generateSocialLinks(data.socialLinks, true)}
            </div>
        </div>
    `;
    
    // Summary
    if (data.summary) {
        html += `
            <div class="resume-section">
                <div class="section-title">Summary</div>
                <div class="section-content">
                    <div class="entry-description">${escapeHtml(data.summary)}</div>
                </div>
            </div>
        `;
    }
    
    // Skills
    if (data.skills.length > 0) {
        html += `
            <div class="resume-section">
                <div class="section-title">Skills</div>
                <div class="section-content">
                    <div class="skills-list">
                        ${data.skills.map(skill => `<span class="skill-item">${escapeHtml(skill)}</span>`).join('')}
                    </div>
                </div>
            </div>
        `;
    }
    
    // Experience
    if (data.experience.length > 0 && data.experience.some(exp => exp.company || exp.role)) {
        html += `
            <div class="resume-section">
                <div class="section-title">Experience</div>
                <div class="section-content">
                    ${data.experience.map(exp => {
                        if (!exp.company && !exp.role) return '';
                        return `
                            <div class="entry-item">
                                <div class="entry-title">${escapeHtml(exp.role || 'Role')}</div>
                                <div class="entry-subtitle">${escapeHtml(exp.company || 'Company')}</div>
                                ${exp.duration ? `<div class="entry-date">${escapeHtml(exp.duration)}</div>` : ''}
                                ${exp.description ? `<div class="entry-description">${escapeHtml(exp.description)}</div>` : ''}
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }
    
    // Education
    if (data.education.length > 0 && data.education.some(edu => edu.degree || edu.institution)) {
        html += `
            <div class="resume-section">
                <div class="section-title">Education</div>
                <div class="section-content">
                    ${data.education.map(edu => {
                        if (!edu.degree && !edu.institution) return '';
                        return `
                            <div class="entry-item">
                                <div class="entry-title">${escapeHtml(edu.degree || 'Degree')}</div>
                                <div class="entry-subtitle">${escapeHtml(edu.institution || 'Institution')}</div>
                                ${edu.year ? `<div class="entry-date">${escapeHtml(edu.year)}</div>` : ''}
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }
    
    // Projects
    if (data.projects.length > 0 && data.projects.some(proj => proj.title || proj.description)) {
        html += `
            <div class="resume-section">
                <div class="section-title">Projects</div>
                <div class="section-content">
                    ${data.projects.map(proj => {
                        if (!proj.title && !proj.description) return '';
                        return `
                            <div class="entry-item">
                                <div class="entry-title">${escapeHtml(proj.title || 'Project Title')}</div>
                                ${proj.techStack ? `<div class="entry-date">${escapeHtml(proj.techStack)}</div>` : ''}
                                ${proj.description ? `<div class="entry-description">${escapeHtml(proj.description)}</div>` : ''}
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }
    
    // Certifications
    if (data.certifications && data.certifications.length > 0 && data.certifications.some(cert => cert.name)) {
        html += `
            <div class="resume-section">
                <div class="section-title">Certifications</div>
                <div class="section-content">
                    ${data.certifications.map(cert => {
                        if (!cert.name) return '';
                        return `
                            <div class="entry-item">
                                <div class="entry-title">${escapeHtml(cert.name)}</div>
                                ${cert.issuer ? `<div class="entry-subtitle">${escapeHtml(cert.issuer)}</div>` : ''}
                                ${cert.date ? `<div class="entry-date">${escapeHtml(cert.date)}</div>` : ''}
                                ${cert.credentialId ? `<div class="entry-description">Credential ID: ${escapeHtml(cert.credentialId)}</div>` : ''}
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }
    
    // Languages
    if (data.languages && data.languages.length > 0 && data.languages.some(lang => lang.language)) {
        html += `
            <div class="resume-section">
                <div class="section-title">Languages</div>
                <div class="section-content">
                    <div class="skills-list">
                        ${data.languages.map(lang => {
                            if (!lang.language) return '';
                            return `<span class="skill-item">${escapeHtml(lang.language)} - ${escapeHtml(lang.proficiency || 'Native')}</span>`;
                        }).join('')}
                    </div>
                </div>
            </div>
        `;
    }
    
    return html;
}

/**
 * Generate Template 3 (Minimalist) HTML
 */
function generateTemplate3(data) {
    let html = `
        <div class="resume-header">
            <div class="resume-name">${escapeHtml(data.personalDetails.fullName) || 'Your Name'}</div>
            <div class="resume-title">${escapeHtml(data.personalDetails.jobTitle) || 'Job Title'}</div>
            <div class="resume-contact">
                ${data.personalDetails.email ? `<span>📧 ${escapeHtml(data.personalDetails.email)}</span>` : ''}
                ${data.personalDetails.phone ? `<span>📞 ${escapeHtml(data.personalDetails.phone)}</span>` : ''}
                ${data.personalDetails.location ? `<span>📍 ${escapeHtml(data.personalDetails.location)}</span>` : ''}
            </div>
            ${generateSocialLinks(data.socialLinks)}
        </div>
    `;
    
    // Summary
    if (data.summary) {
        html += `
            <div class="resume-section">
                <div class="section-title">Summary</div>
                <div class="section-content">
                    <div class="entry-description">${escapeHtml(data.summary)}</div>
                </div>
            </div>
        `;
    }
    
    // Skills
    if (data.skills.length > 0) {
        html += `
            <div class="resume-section">
                <div class="section-title">Skills</div>
                <div class="section-content">
                    <div class="skills-list">
                        ${data.skills.map(skill => `<span class="skill-item">${escapeHtml(skill)}</span>`).join('')}
                    </div>
                </div>
            </div>
        `;
    }
    
    // Experience
    if (data.experience.length > 0 && data.experience.some(exp => exp.company || exp.role)) {
        html += `
            <div class="resume-section">
                <div class="section-title">Experience</div>
                <div class="section-content">
                    ${data.experience.map(exp => {
                        if (!exp.company && !exp.role) return '';
                        return `
                            <div class="entry-item">
                                <div class="entry-header">
                                    <div class="entry-title">${escapeHtml(exp.role || 'Role')}</div>
                                    ${exp.duration ? `<div class="entry-date">${escapeHtml(exp.duration)}</div>` : ''}
                                </div>
                                <div class="entry-subtitle">${escapeHtml(exp.company || 'Company')}</div>
                                ${exp.description ? `<div class="entry-description">${escapeHtml(exp.description)}</div>` : ''}
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }
    
    // Education
    if (data.education.length > 0 && data.education.some(edu => edu.degree || edu.institution)) {
        html += `
            <div class="resume-section">
                <div class="section-title">Education</div>
                <div class="section-content">
                    ${data.education.map(edu => {
                        if (!edu.degree && !edu.institution) return '';
                        return `
                            <div class="entry-item">
                                <div class="entry-title">${escapeHtml(edu.degree || 'Degree')}</div>
                                <div class="entry-subtitle">${escapeHtml(edu.institution || 'Institution')}</div>
                                ${edu.year ? `<div class="entry-date">${escapeHtml(edu.year)}</div>` : ''}
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }
    
    // Projects
    if (data.projects.length > 0 && data.projects.some(proj => proj.title || proj.description)) {
        html += `
            <div class="resume-section">
                <div class="section-title">Projects</div>
                <div class="section-content">
                    ${data.projects.map(proj => {
                        if (!proj.title && !proj.description) return '';
                        return `
                            <div class="entry-item">
                                <div class="entry-title">${escapeHtml(proj.title || 'Project Title')}</div>
                                ${proj.techStack ? `<div class="entry-date">${escapeHtml(proj.techStack)}</div>` : ''}
                                ${proj.description ? `<div class="entry-description">${escapeHtml(proj.description)}</div>` : ''}
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }
    
    // Certifications
    if (data.certifications && data.certifications.length > 0 && data.certifications.some(cert => cert.name)) {
        html += `
            <div class="resume-section">
                <div class="section-title">Certifications</div>
                <div class="section-content">
                    ${data.certifications.map(cert => {
                        if (!cert.name) return '';
                        return `
                            <div class="entry-item">
                                <div class="entry-title">${escapeHtml(cert.name)}</div>
                                ${cert.issuer ? `<div class="entry-subtitle">${escapeHtml(cert.issuer)}</div>` : ''}
                                ${cert.date ? `<div class="entry-date">${escapeHtml(cert.date)}</div>` : ''}
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }
    
    // Languages
    if (data.languages && data.languages.length > 0 && data.languages.some(lang => lang.language)) {
        html += `
            <div class="resume-section">
                <div class="section-title">Languages</div>
                <div class="section-content">
                    <div class="skills-list">
                        ${data.languages.map(lang => {
                            if (!lang.language) return '';
                            return `<span class="skill-item">${escapeHtml(lang.language)} - ${escapeHtml(lang.proficiency || 'Native')}</span>`;
                        }).join('')}
                    </div>
                </div>
            </div>
        `;
    }
    
    return html;
}

/**
 * Generate Template 4 (Professional) HTML
 */
function generateTemplate4(data) {
    let html = `
        <div class="resume-header">
            <div class="resume-name">${escapeHtml(data.personalDetails.fullName) || 'Your Name'}</div>
            <div class="resume-title">${escapeHtml(data.personalDetails.jobTitle) || 'Job Title'}</div>
            <div class="resume-contact">
                ${data.personalDetails.email ? `<div class="contact-item">📧 ${escapeHtml(data.personalDetails.email)}</div>` : ''}
                ${data.personalDetails.phone ? `<div class="contact-item">📞 ${escapeHtml(data.personalDetails.phone)}</div>` : ''}
                ${data.personalDetails.location ? `<div class="contact-item">📍 ${escapeHtml(data.personalDetails.location)}</div>` : ''}
                ${generateSocialLinks(data.socialLinks, true)}
            </div>
        </div>
    `;
    
    // Summary
    if (data.summary) {
        html += `
            <div class="resume-section">
                <div class="section-title">Summary</div>
                <div class="section-content">
                    <div class="entry-description">${escapeHtml(data.summary)}</div>
                </div>
            </div>
        `;
    }
    
    // Skills
    if (data.skills.length > 0) {
        html += `
            <div class="resume-section">
                <div class="section-title">Skills</div>
                <div class="section-content">
                    <div class="skills-list">
                        ${data.skills.map(skill => `<span class="skill-item">${escapeHtml(skill)}</span>`).join('')}
                    </div>
                </div>
            </div>
        `;
    }
    
    // Experience
    if (data.experience.length > 0 && data.experience.some(exp => exp.company || exp.role)) {
        html += `
            <div class="resume-section">
                <div class="section-title">Experience</div>
                <div class="section-content">
                    ${data.experience.map(exp => {
                        if (!exp.company && !exp.role) return '';
                        return `
                            <div class="entry-item">
                                <div class="entry-title">${escapeHtml(exp.role || 'Role')}</div>
                                <div class="entry-subtitle">${escapeHtml(exp.company || 'Company')}</div>
                                ${exp.duration ? `<div class="entry-date">${escapeHtml(exp.duration)}</div>` : ''}
                                ${exp.description ? `<div class="entry-description">${escapeHtml(exp.description)}</div>` : ''}
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }
    
    // Education
    if (data.education.length > 0 && data.education.some(edu => edu.degree || edu.institution)) {
        html += `
            <div class="resume-section">
                <div class="section-title">Education</div>
                <div class="section-content">
                    ${data.education.map(edu => {
                        if (!edu.degree && !edu.institution) return '';
                        return `
                            <div class="entry-item">
                                <div class="entry-title">${escapeHtml(edu.degree || 'Degree')}</div>
                                <div class="entry-subtitle">${escapeHtml(edu.institution || 'Institution')}</div>
                                ${edu.year ? `<div class="entry-date">${escapeHtml(edu.year)}</div>` : ''}
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }
    
    // Projects
    if (data.projects.length > 0 && data.projects.some(proj => proj.title || proj.description)) {
        html += `
            <div class="resume-section">
                <div class="section-title">Projects</div>
                <div class="section-content">
                    ${data.projects.map(proj => {
                        if (!proj.title && !proj.description) return '';
                        return `
                            <div class="entry-item">
                                <div class="entry-title">${escapeHtml(proj.title || 'Project Title')}</div>
                                ${proj.techStack ? `<div class="entry-date">${escapeHtml(proj.techStack)}</div>` : ''}
                                ${proj.description ? `<div class="entry-description">${escapeHtml(proj.description)}</div>` : ''}
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }
    
    // Certifications
    if (data.certifications && data.certifications.length > 0 && data.certifications.some(cert => cert.name)) {
        html += `
            <div class="resume-section">
                <div class="section-title">Certifications</div>
                <div class="section-content">
                    ${data.certifications.map(cert => {
                        if (!cert.name) return '';
                        return `
                            <div class="entry-item">
                                <div class="entry-title">${escapeHtml(cert.name)}</div>
                                ${cert.issuer ? `<div class="entry-subtitle">${escapeHtml(cert.issuer)}</div>` : ''}
                                ${cert.date ? `<div class="entry-date">${escapeHtml(cert.date)}</div>` : ''}
                                ${cert.credentialId ? `<div class="entry-description">Credential ID: ${escapeHtml(cert.credentialId)}</div>` : ''}
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }
    
    // Languages
    if (data.languages && data.languages.length > 0 && data.languages.some(lang => lang.language)) {
        html += `
            <div class="resume-section">
                <div class="section-title">Languages</div>
                <div class="section-content">
                    <div class="skills-list">
                        ${data.languages.map(lang => {
                            if (!lang.language) return '';
                            return `<span class="skill-item">${escapeHtml(lang.language)} - ${escapeHtml(lang.proficiency || 'Native')}</span>`;
                        }).join('')}
                    </div>
                </div>
            </div>
        `;
    }
    
    return html;
}

/**
 * Generate social links HTML
 */
function generateSocialLinks(socialLinks, isVertical = false) {
    const links = [];
    if (socialLinks.linkedin) {
        links.push(`<a href="${escapeHtml(socialLinks.linkedin)}" target="_blank" class="social-link">LinkedIn</a>`);
    }
    if (socialLinks.github) {
        links.push(`<a href="${escapeHtml(socialLinks.github)}" target="_blank" class="social-link">GitHub</a>`);
    }
    if (socialLinks.portfolio) {
        links.push(`<a href="${escapeHtml(socialLinks.portfolio)}" target="_blank" class="social-link">Portfolio</a>`);
    }
    
    if (links.length === 0) return '';
    
    if (isVertical) {
        return links.map(link => `<div class="contact-item">${link}</div>`).join('');
    }
    
    return `<div class="social-links">${links.join('')}</div>`;
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ============================================
// PDF Export
// ============================================
/**
 * Download resume as PDF
 */
function downloadPDF() {
    // Import html2pdf library dynamically
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
    script.onload = () => {
        const element = document.getElementById('resumePreview');
        const opt = {
            margin: 0.5,
            filename: `${state.resumeData.personalDetails.fullName || 'resume'}_resume.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true },
            jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
        };
        
        html2pdf().set(opt).from(element).save();
    };
    document.head.appendChild(script);
}

// ============================================
// Form Validation
// ============================================
/**
 * Validate a form field
 */
function validateField(e) {
    const field = e.target;
    if (field.hasAttribute('required') && !field.value.trim()) {
        field.style.borderColor = '#dc3545';
        return false;
    }
    
    // Email validation
    if (field.type === 'email' && field.value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(field.value)) {
            field.style.borderColor = '#dc3545';
            return false;
        }
    }
    
    field.style.borderColor = '';
    return true;
}

// Make functions globally accessible for inline event handlers
window.updateExperienceEntry = updateExperienceEntry;
window.removeExperienceEntry = removeExperienceEntry;
window.duplicateExperienceEntry = duplicateExperienceEntry;
window.updateEducationEntry = updateEducationEntry;
window.removeEducationEntry = removeEducationEntry;
window.duplicateEducationEntry = duplicateEducationEntry;
window.updateProjectEntry = updateProjectEntry;
window.removeProjectEntry = removeProjectEntry;
window.duplicateProjectEntry = duplicateProjectEntry;
window.updateCertificationEntry = updateCertificationEntry;
window.removeCertificationEntry = removeCertificationEntry;
window.duplicateCertificationEntry = duplicateCertificationEntry;
window.updateLanguageEntry = updateLanguageEntry;
window.removeLanguageEntry = removeLanguageEntry;
window.duplicateLanguageEntry = duplicateLanguageEntry;

