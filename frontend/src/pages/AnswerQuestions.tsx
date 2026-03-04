import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { questionAPI } from '../api';
import { formatTimeAgo } from '../utils/timeFormat';

interface Question {
  _id: string;
  content: string;
  answer?: string;
  asker: { _id: string; username: string };
  answerer: { _id: string; username: string };
  createdAt: string;
  answeredAt?: string;
}

const AnswerQuestions: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    try {
      setLoading(true);
      const response = await questionAPI.getReceived();
      setQuestions(response.data);
    } catch (err: any) {
      setError(err.response?.data?.message || '加载问题失败');
      setTimeout(() => setError(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerQuestion = async (questionId: string, answer: string) => {
    try {
      await questionAPI.answer(questionId, answer);
      setQuestions(prev => prev.map(q => 
        q._id === questionId ? { ...q, answer, answeredAt: new Date().toISOString() } : q
      ));
    } catch (err: any) {
      setError(err.response?.data?.message || '回答失败');
      setTimeout(() => setError(''), 3000);
    }
  };

  return (
    <div>
      {error && (
        <div className="toast-container">
          <div className="toast error">
            {error}
          </div>
        </div>
      )}

      <div className="header">
        <div className="header-content">
          <button onClick={() => navigate('/')} className="btn btn-ghost btn-sm">
            ← 返回
          </button>
          <h1 style={{ fontSize: '1rem' }}>我的解答</h1>
          <div style={{ width: 40 }}></div>
        </div>
      </div>

      <div className="container">
        <div style={{ marginBottom: 16 }}>
          <h2 style={{ margin: 0, fontSize: '20px' }}>待解答问题 ({questions.length})</h2>
          <p className="text-muted">回答这些问题，帮助他人获取知识</p>
        </div>

        {loading ? (
          <div className="loading-spinner"></div>
        ) : questions.length === 0 ? (
          <div className="card empty-state">
            <span className="empty-state-icon">💭</span>
            <div className="empty-state-text">还没有待解答的问题</div>
            <div className="empty-state-subtext">太棒了！所有问题都已解答</div>
          </div>
        ) : (
          <div className="card">
            {questions.map((question) => (
              <div key={question._id} className="question-item">
                <div className="question-header">
                  <div className="question-users">
                    <span>{question.asker.username}</span>
                    <span className="arrow">→</span>
                    <span>你</span>
                  </div>
                  <div className="question-time">
                    {formatTimeAgo(question.createdAt)}
                  </div>
                </div>
                <div className="question-content">{question.content}</div>
                <div className="form-group">
                  <label>您的回答</label>
                  <textarea
                    value={question.answer || ''}
                    onChange={(e) => handleAnswerQuestion(question._id, e.target.value)}
                    placeholder="请输入您的回答..."
                    rows={3}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AnswerQuestions;
