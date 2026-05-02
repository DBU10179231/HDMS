import React, { useState, useEffect } from 'react';
import axios from 'axios';
import API_URL from '../config';
import './admin/AdminDashboard.css';

const KnowledgeBase = () => {
  const [articles, setArticles] = useState([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedArticle, setSelectedArticle] = useState(null);

  const categories = ['Loan', 'Payment', 'Account', 'Technical'];

  useEffect(() => {
    const fetchArticles = async () => {
      try {
        const token = localStorage.getItem('token');
        const { data } = await axios.get(`${API_URL}/knowledge-base`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setArticles(data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchArticles();
  }, []);

  const filtered = articles.filter(a => {
    const matchSearch = a.title.toLowerCase().includes(search.toLowerCase()) || 
                        a.content.toLowerCase().includes(search.toLowerCase());
    const matchCategory = categoryFilter ? a.category === categoryFilter : true;
    return matchSearch && matchCategory;
  });

  if (loading) return <div className="loading-spinner">Searching knowledge base...</div>;

  return (
    <div className="kb-page">
      <div className="dashboard-welcome">
        <h2>Self-Service Portal 📚</h2>
        <p>Find quick answers to common issues before submitting a ticket.</p>
      </div>

      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-box">
            <span className="search-icon">🔍</span>
            <input 
              type="text" 
              placeholder="How can we help today?" 
              value={search} 
              onChange={(e) => setSearch(e.target.value)} 
            />
          </div>
          <select className="filter-select" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
            <option value="">All Categories</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      <div className="kb-grid">
        {filtered.length === 0 ? (
          <div className="empty-state full-width">No articles found matching your search.</div>
        ) : (
          filtered.map(article => (
            <div key={article._id} className="kb-card" onClick={() => setSelectedArticle(article)}>
              <span className={`kb-category-tag ${article.category.toLowerCase()}`}>{article.category}</span>
              <h3>{article.title}</h3>
              <p>{article.content.substring(0, 100)}...</p>
              <button className="btn-text">Read More →</button>
            </div>
          ))
        )}
      </div>

      {selectedArticle && (
        <div className="modal-overlay" onClick={() => setSelectedArticle(null)}>
          <div className="modal kb-modal" onClick={(e) => e.stopPropagation()}>
            <div className="kb-modal-header">
              <span className={`kb-category-tag ${selectedArticle.category.toLowerCase()}`}>{selectedArticle.category}</span>
              <h2>{selectedArticle.title}</h2>
            </div>
            <div className="kb-modal-content">
              <p>{selectedArticle.content}</p>
              {selectedArticle.tags?.length > 0 && (
                <div className="kb-tags">
                  {selectedArticle.tags.map(tag => <span key={tag} className="kb-tag">#{tag}</span>)}
                </div>
              )}
            </div>
            <div className="form-actions">
              <button className="btn btn-outline" onClick={() => setSelectedArticle(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default KnowledgeBase;
