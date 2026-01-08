// Funcionalidade para abrir e fechar modais
        document.querySelectorAll('.abrir-modal').forEach(button => {
            button.addEventListener('click', function() {
                const modalId = this.getAttribute('data-modal');
                document.getElementById(modalId).style.display = 'block';
            });
        });

        document.querySelectorAll('.close-btn').forEach(button => {
            button.addEventListener('click', function() {
                this.closest('.modal').style.display = 'none';
            });
        });

        // Fechar modal ao clicar fora dele
        window.addEventListener('click', function(event) {
            if (event.target.classList.contains('modal')) {
                event.target.style.display = 'none';
            }
        });

        // Funcionalidade para as perguntas frequentes
        document.querySelectorAll('.faq-question').forEach(question => {
            question.addEventListener('click', () => {
                const answer = question.nextElementSibling;
                const isActive = answer.classList.contains('active');

                // Fecha todas as respostas
                document.querySelectorAll('.faq-answer').forEach(item => {
                    item.classList.remove('active');
                });

                // document.querySelectorAll('.faq-question span').forEach(item => {
                //     item.textContent = '+';
                // });

                // Se a resposta clicada não estava ativa, abre ela
                if (!isActive) {
                    answer.classList.add('active');
                    question.querySelector('span').textContent = '-';
                }
            });
        });

        

        

// Enhanced Search Functionality
let searchIndex = [];

// Build search index when page loads
function buildSearchIndex() {
  searchIndex = [];

  // Index all modal sections
  document.querySelectorAll(".modal").forEach((modal) => {
    const modalId = modal.id;
    const modalTitle =
      modal.querySelector(".modal-header h2")?.textContent.trim() || "";

    // Index each section within the modal
    modal.querySelectorAll(".modal-section").forEach((section, index) => {
      const sectionTitle =
        section.querySelector("h3")?.textContent.trim() || "";
      const sectionText = section.textContent.trim();

      searchIndex.push({
        modalId: modalId,
        modalTitle: modalTitle,
        sectionTitle: sectionTitle,
        content: sectionText,
        element: section,
        sectionIndex: index,
      });
    });

    // Index FAQ items separately
    modal.querySelectorAll(".faq-item").forEach((faqItem, index) => {
      const question =
        faqItem.querySelector(".faq-question h4")?.textContent.trim() || "";
      const answer =
        faqItem.querySelector(".faq-answer")?.textContent.trim() || "";

      searchIndex.push({
        modalId: modalId,
        modalTitle: modalTitle,
        sectionTitle: question,
        content: question + " " + answer,
        element: faqItem,
        isFaq: true,
        sectionIndex: index,
      });
    });

    // Index steps within sections
    modal.querySelectorAll(".step").forEach((step, index) => {
      const stepTitle = step.querySelector("h4")?.textContent.trim() || "";
      const stepContent = step.textContent.trim();
      const parentSection = step.closest(".modal-section");
      const sectionTitle =
        parentSection?.querySelector("h3")?.textContent.trim() || "";

      searchIndex.push({
        modalId: modalId,
        modalTitle: modalTitle,
        sectionTitle: stepTitle || sectionTitle,
        content: stepContent,
        element: step,
        isStep: true,
        sectionIndex: index,
      });
    });
  });
}

// Perform search
function performSearch(query) {
  if (!query.trim()) {
    alert("Por favor, digite algo para buscar.");
    return;
  }

  const searchTerm = query
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  const results = [];

  searchIndex.forEach((item) => {
    const normalizedContent = item.content
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

    if (normalizedContent.includes(searchTerm)) {
      // Calculate relevance score
      let score = 0;
      const titleNormalized = item.sectionTitle
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

      // Higher score if found in title
      if (titleNormalized.includes(searchTerm)) {
        score += 10;
      }

      // Count occurrences
      const occurrences = (
        normalizedContent.match(new RegExp(searchTerm, "g")) || []
      ).length;
      score += occurrences;

      results.push({
        ...item,
        score: score,
        query: searchTerm,
      });
    }
  });

  // Sort by relevance
  results.sort((a, b) => b.score - a.score);

  if (results.length === 0) {
    showSearchResults(
      'Nenhum resultado encontrado para: "' + query + '"',
      [],
      query
    );
  } else {
    showSearchResults('Resultados para: "' + query + '"', results, query);
  }
}

// Display search results
function showSearchResults(title, results, query) {
  let searchModal = document.getElementById("modal-search-results");

  if (!searchModal) {
    searchModal = createSearchModal();
  }

  const modalBody = searchModal.querySelector(".modal-body");

  if (results.length === 0) {
    modalBody.innerHTML = `
            <div class="modal-section">
                <h3><i class="fas fa-search"></i> ${title}</h3>
                <p>Tente usar palavras-chave diferentes ou termos mais genéricos.</p>
                <p style="margin-top: 20px;"><strong>Sugestões:</strong></p>
                <ul style="margin-left: 20px; line-height: 1.8;">
                    <li>Use termos mais simples (ex: "QGIS" ao invés de "instalação do QGIS")</li>
                    <li>Verifique a ortografia</li>
                    <li>Tente sinônimos ou termos relacionados</li>
                </ul>
            </div>
        `;
  } else {
    modalBody.innerHTML = `
            <div class="modal-section">
                <h3><i class="fas fa-search"></i> ${title}</h3>
                <p style="margin-bottom: 20px; color: #666;">
                    Encontrado${results.length === 1 ? "" : "s"} ${
      results.length
    } resultado${results.length === 1 ? "" : "s"}
                </p>
                ${generateResultsHTML(results, query)}
            </div>
        `;
  }

  searchModal.style.display = "block";
}

// Create search results modal
function createSearchModal() {
  const modal = document.createElement("div");
  modal.id = "modal-search-results";
  modal.className = "modal";
  modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h2><i class="fas fa-search"></i> Resultados da Busca</h2>
                <button class="close-btn">&times;</button>
            </div>
            <div class="modal-body"></div>
        </div>
    `;

  document.body.appendChild(modal);

  // Add close functionality
  modal.querySelector(".close-btn").addEventListener("click", function () {
    modal.style.display = "none";
  });

  // Close when clicking outside
  modal.addEventListener("click", function (event) {
    if (event.target === modal) {
      modal.style.display = "none";
    }
  });

  return modal;
}

// Generate HTML for search results
function generateResultsHTML(results, query) {
  return results
    .map(
      (result, index) => `
        <div class="step" style="cursor: pointer; transition: transform 0.2s;" 
             onclick="openSearchResult(${index})">
            <div class="step-number">${index + 1}</div>
            <div class="step-content">
                <h4>${highlightText(result.sectionTitle, query)}</h4>
                <p style="font-size: 0.9em; color: #666; margin-bottom: 8px;">
                    <i class="fas fa-folder-open"></i> ${result.modalTitle}
                </p>
                <p>${getPreview(result.content, query, 180)}</p>
                <small style="color: var(--secondary-color); font-weight: bold;">
                    <i class="fas fa-arrow-right"></i> Clique para ver mais
                </small>
            </div>
        </div>
    `
    )
    .join("");
}

// Get content preview with highlighted search term
function getPreview(content, query, maxLength) {
  const normalizedContent = content
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  const normalizedQuery = query.toLowerCase();

  // Find the position of the search term
  const position = normalizedContent.indexOf(normalizedQuery);

  if (position === -1) {
    // If not found, return beginning
    const cleaned = content.replace(/\s+/g, " ").trim();
    return highlightText(
      cleaned.length > maxLength
        ? cleaned.substring(0, maxLength) + "..."
        : cleaned,
      query
    );
  }

  // Show context around the search term
  const start = Math.max(0, position - 60);
  const end = Math.min(content.length, position + query.length + 120);

  let preview = content.substring(start, end).replace(/\s+/g, " ").trim();

  if (start > 0) preview = "..." + preview;
  if (end < content.length) preview = preview + "...";

  return highlightText(preview, query);
}

// Highlight search term in text
function highlightText(text, query) {
  if (!query) return text;

  const normalizedText = text.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const normalizedQuery = query.toLowerCase();

  const regex = new RegExp(`(${escapeRegex(normalizedQuery)})`, "gi");

  // Create a map of positions
  let result = text;
  const matches = [];
  let match;
  let searchText = normalizedText;

  while ((match = regex.exec(searchText)) !== null) {
    matches.push({
      start: match.index,
      end: match.index + match[0].length,
    });
  }

  // Replace from end to start to maintain positions
  matches.reverse().forEach((m) => {
    const original = text.substring(m.start, m.end);
    result =
      result.substring(0, m.start) +
      `<mark style="background-color: #fff3cd; padding: 2px 4px; border-radius: 3px; font-weight: bold;">${original}</mark>` +
      result.substring(m.end);
  });

  return result;
}

// Escape special regex characters
function escapeRegex(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Open search result
let currentSearchResults = [];

function openSearchResult(index) {
  if (!currentSearchResults[index]) return;

  const result = currentSearchResults[index];

  // Close search results modal
  document.getElementById("modal-search-results").style.display = "none";

  // Open target modal
  const targetModal = document.getElementById(result.modalId);
  if (targetModal) {
    targetModal.style.display = "block";

    // Scroll to the specific element
    setTimeout(() => {
      if (result.element) {
        result.element.scrollIntoView({ behavior: "smooth", block: "center" });

        // Highlight the section briefly
        result.element.style.backgroundColor = "#fff3cd";
        result.element.style.transition = "background-color 0.3s ease";

        // If it's a FAQ, expand it
        if (result.isFaq) {
          const answer = result.element.querySelector(".faq-answer");
          if (answer && !answer.classList.contains("active")) {
            answer.classList.add("active");
          }
        }

        setTimeout(() => {
          result.element.style.backgroundColor = "";
        }, 2000);
      }
    }, 300);
  }
}

// Update the generateResultsHTML to store results globally
function showSearchResults(title, results, query) {
  currentSearchResults = results; // Store results globally

  let searchModal = document.getElementById("modal-search-results");

  if (!searchModal) {
    searchModal = createSearchModal();
  }

  const modalBody = searchModal.querySelector(".modal-body");

  if (results.length === 0) {
    modalBody.innerHTML = `
            <div class="modal-section">
                <h3><i class="fas fa-search"></i> ${title}</h3>
                <p>Tente usar palavras-chave diferentes ou termos mais genéricos.</p>
                <p style="margin-top: 20px;"><strong>Sugestões:</strong></p>
                <ul style="margin-left: 20px; line-height: 1.8;">
                    <li>Use termos mais simples (ex: "QGIS" ao invés de "instalação do QGIS")</li>
                    <li>Verifique a ortografia</li>
                    <li>Tente sinônimos ou termos relacionados</li>
                </ul>
            </div>
        `;
  } else {
    modalBody.innerHTML = `
            <div class="modal-section">
                <h3><i class="fas fa-search"></i> ${title}</h3>
                <p style="margin-bottom: 20px; color: #666;">
                    Encontrado${results.length === 1 ? "" : "s"} ${
      results.length
    } resultado${results.length === 1 ? "" : "s"}
                </p>
                ${generateResultsHTML(results, query)}
            </div>
        `;
  }

  searchModal.style.display = "block";
}

// Search button click handler
document
  .querySelector(".search-box button")
  .addEventListener("click", function () {
    const searchTerm = document.querySelector(".search-box input").value;
    if (searchTerm.trim() !== "") {
      performSearch(searchTerm);
    }
  });

// Allow pressing Enter to search
document
  .querySelector(".search-box input")
  .addEventListener("keypress", function (e) {
    if (e.key === "Enter") {
      const searchTerm = this.value;
      if (searchTerm.trim() !== "") {
        performSearch(searchTerm);
      }
    }
  });

// Build search index when page loads
document.addEventListener("DOMContentLoaded", function () {
  buildSearchIndex();
});
