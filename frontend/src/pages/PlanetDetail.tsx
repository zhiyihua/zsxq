import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { planetAPI, questionAPI } from '../api';
import { formatTimeAgo } from '../utils/timeFormat';

interface Planet {
  _id: string;
  name: string;
  description: string;
  creator: { _id: string; username: string };
  members: Array<{ _id: string; username: string }>;
  answerers: Array<{ _id: string; username: string }>;
}

interface Question {
  _id: string;
  content: string;
  answer?: string;
  asker: { _id: string; username: string };
  answerer: { _id: string; username: string };
  createdAt: string;
  answeredAt?: string;
}

const PlanetDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [planet, setPlanet] = useState<Planet | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAnswererModal, setShowAnswererModal] = useState(false);
  const [selectedAnswerers, setSelectedAnswerers] = useState<string[]>([]);
  const [showQuestionModal, setShowQuestionModal] = useState(false);
  const [questionContent, setQuestionContent] = useState('');
  const [selectedAnswerer, setSelectedAnswerer] = useState('');
  const [showAnswererDropdown, setShowAnswererDropdown] = useState(false);
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'all' | 'asked' | 'answer'>('all');
  const [isAnswerer, setIsAnswerer] = useState(false);
  const [isCreator, setIsCreator] = useState(false);

  // 解析转义字符 - 处理可能的双重转义
  const parseAnswer = (text: string): string => {
    if (!text) return '';
    
    try {
      // 尝试使用 JSON.parse 来处理转义字符
      // 如果文本看起来像是被转义过的字符串
      if (text.includes('\\n') || text.includes('\\t') || text.includes('\\"')) {
        // 将文本包装成 JSON 字符串格式，然后解析
        const wrapped = `"${text.replace(/"/g, '\\"')}"`;
        return JSON.parse(wrapped);
      }
    } catch (e) {
      // 如果 JSON.parse 失败，使用手动替换
    }
    
    // 手动替换常见的转义字符
    return text
      .replace(/\\n/g, '\n')      // 换行
      .replace(/\\t/g, '\t')      // 制表符
      .replace(/\\r/g, '\r')      // 回车
      .replace(/\\"/g, '"')       // 双引号
      .replace(/\\'/g, "'")       // 单引号
      .replace(/\\\\/g, '\\');    // 反斜杠
  };

  useEffect(() => {
    fetchPlanetData();
  }, [id]);

  const fetchPlanetData = async () => {
    try {
      setLoading(true);
      const [planetRes, questionsRes] = await Promise.all([
        planetAPI.getById(id!),
        questionAPI.getByPlanet(id!)
      ]);
      setPlanet(planetRes.data);
      setQuestions(questionsRes.data);
      setIsAnswerer(planetRes.data.answerers.some((a: any) => a._id === user?._id));
      setIsCreator(planetRes.data.creator._id === user?._id);
      setSelectedAnswerers(planetRes.data.answerers.map((a: any) => a._id));
    } catch (err: any) {
      setError(err.response?.data?.message || '加载星球数据失败');
      setTimeout(() => setError(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleSetAnswerers = async () => {
    try {
      await planetAPI.setAnswerers(id!, selectedAnswerers);
      setShowAnswererModal(false);
      fetchPlanetData();
    } catch (err: any) {
      setError(err.response?.data?.message || '设置解答人失败');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleAskQuestion = async () => {
    if (!questionContent.trim() || !selectedAnswerer) {
      setError('请填写完整信息');
      setTimeout(() => setError(''), 3000);
      return;
    }
    try {
      await questionAPI.create(id!, selectedAnswerer, questionContent);
      setShowQuestionModal(false);
      setQuestionContent('');
      setSelectedAnswerer('');
      fetchPlanetData();
    } catch (err: any) {
      setError(err.response?.data?.message || '提问失败');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleAnswerQuestion = async (questionId: string, answer: string) => {
    if (!answer.trim()) {
      setError('请输入回答内容');
      setTimeout(() => setError(''), 3000);
      return;
    }
    try {
      await questionAPI.answer(questionId, answer);
      fetchPlanetData();
    } catch (err: any) {
      setError(err.response?.data?.message || '回答失败');
      setTimeout(() => setError(''), 3000);
    }
  };

  const toggleAnswererSelection = (userId: string) => {
    setSelectedAnswerers(prev =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  if (!planet) {
    return (
      <div className="container">
        <div className="card empty-state">
          <span className="empty-state-icon">🌍</span>
          <div className="empty-state-text">星球不存在</div>
          <div className="empty-state-subtext">请检查链接是否正确</div>
        </div>
      </div>
    );
  }

  const unansweredCount = questions.filter(q => !q.answer && q.answerer._id === user?._id).length;
  const myAskedQuestions = questions.filter(q => q.asker._id === user?._id);
  const myAnswerQuestions = questions.filter(q => q.answerer._id === user?._id);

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
          <h1>{planet.name}</h1>
          {isCreator && (
            <button 
              onClick={() => setShowAnswererModal(true)}
              className="btn btn-secondary btn-sm"
            >
              设置解答人
            </button>
          )}
          {!isCreator && <div style={{ width: 88 }}></div>}
        </div>
      </div>

      <div className="container">
        <div className="planet-detail-header">
          <div className="planet-detail-icon">🪐</div>
          <div className="planet-detail-info">
            <h2>{planet.name}</h2>
            <p>{planet.description}</p>
            <div className="planet-stats-inline">
              <div className="planet-stat-inline">
                <span className="planet-stat-icon-small">👤</span>
                <span className="planet-stat-text">{planet.creator.username}</span>
              </div>
              <div className="planet-stat-inline">
                <span className="planet-stat-icon-small">👥</span>
                <span className="planet-stat-text">{planet.members.length} 成员</span>
              </div>
              <div className="planet-stat-inline">
                <span className="planet-stat-icon-small">⭐</span>
                <span className="planet-stat-text">{planet.answerers.length} 解答人</span>
              </div>
            </div>
          </div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <button 
            onClick={() => {
              if (planet.answerers.length === 0) {
                setError('暂无解答人，请联系星球创建者设置解答人');
                setTimeout(() => setError(''), 3000);
                return;
              }
              setShowQuestionModal(true);
            }}
            className="btn btn-primary btn-block"
          >
            去提问
          </button>
        </div>

        <div className="tabs">
          <button 
            className={`tab ${activeTab === 'all' ? 'active' : ''}`}
            onClick={() => setActiveTab('all')}
          >
            全部
          </button>
          <button 
            className={`tab ${activeTab === 'asked' ? 'active' : ''}`}
            onClick={() => setActiveTab('asked')}
          >
            问答
          </button>
          {isAnswerer && (
            <button 
              className={`tab ${activeTab === 'answer' ? 'active' : ''}`}
              onClick={() => setActiveTab('answer')}
            >
              解答
            </button>
          )}
        </div>

        {activeTab === 'answer' ? (
          <>
            <div className="info-banner" style={{ background: 'linear-gradient(135deg, rgba(52, 199, 89, 0.08) 0%, rgba(52, 199, 89, 0.02) 100%)', borderColor: 'rgba(52, 199, 89, 0.2)' }}>
              <div className="info-banner-content">
                <span className="info-banner-icon">💬</span>
                <div>
                  <h4>还有 {unansweredCount} 个问题等待您回答</h4>
                  <p>帮助他人获取知识，分享您的经验</p>
                </div>
              </div>
            </div>

            {myAnswerQuestions.length === 0 ? (
              <div className="card empty-state">
                <span className="empty-state-icon">💭</span>
                <div className="empty-state-text">还没有任何问题</div>
                <div className="empty-state-subtext">等待用户向您提问</div>
              </div>
            ) : (
              <div className="questions-list">
                {myAnswerQuestions.map((question) => (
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
                    {question.answer ? (
                      <div className="question-answer">
                        <div className="answer-label">已回答</div>
                        <div className="answer-content" style={{ whiteSpace: 'pre-wrap' }}>
                          {parseAnswer(question.answer).length > 200 
                            ? `${parseAnswer(question.answer).substring(0, 200)}...` 
                            : parseAnswer(question.answer)}
                        </div>
                        {question.answeredAt && (
                          <div className="answer-time">
                            {formatTimeAgo(question.answeredAt)}
                          </div>
                        )}
                        {parseAnswer(question.answer).length > 200 && (
                          <button
                            onClick={() => navigate(`/answer/${question._id}`, {
                              state: {
                                question: question.content,
                                answer: question.answer,
                                asker: question.asker.username,
                                answerer: question.answerer.username,
                                answeredAt: question.answeredAt
                              }
                            })}
                            className="btn btn-primary btn-sm"
                            style={{ marginTop: 12 }}
                          >
                            查看完整回答
                          </button>
                        )}
                      </div>
                    ) : (
                      <div style={{ marginTop: 16 }}>
                        <div className="form-group" style={{ marginBottom: 12 }}>
                          <label>您的回答</label>
                          <textarea
                            id={`answer-${question._id}`}
                            placeholder="请输入您的回答..."
                            rows={3}
                          />
                        </div>
                        <button
                          onClick={() => {
                            const textarea = document.getElementById(`answer-${question._id}`) as HTMLTextAreaElement;
                            if (textarea && textarea.value.trim()) {
                              handleAnswerQuestion(question._id, textarea.value);
                            } else {
                              setError('请输入回答内容');
                              setTimeout(() => setError(''), 3000);
                            }
                          }}
                          className="btn btn-primary btn-sm"
                        >
                          提交回答
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <>
            {activeTab === 'asked' && (
              <div className="info-banner">
                <div className="info-banner-content">
                  <span className="info-banner-icon">💭</span>
                  <div>
                    <h4>还有 {myAskedQuestions.filter(q => !q.answer).length} 个问题待解答</h4>
                    <p>您的问题正在等待解答人回复</p>
                  </div>
                </div>
              </div>
            )}

            {(activeTab === 'all' ? questions : myAskedQuestions).length === 0 ? (
              <div className="card empty-state">
                <span className="empty-state-icon">💭</span>
                <div className="empty-state-text">还没有任何问题</div>
                <div className="empty-state-subtext">成为第一个提问的人吧！</div>
              </div>
            ) : (
              <div className="questions-list">
                {(activeTab === 'all' ? questions : myAskedQuestions).map((question) => (
                  <div key={question._id} className="question-item">
                    <div className="question-header">
                      <div className="question-users">
                        <span>{question.asker.username}</span>
                        <span className="arrow">→</span>
                        <span>{question.answerer.username}</span>
                      </div>
                      <div className="question-time">
                        {formatTimeAgo(question.createdAt)}
                      </div>
                    </div>
                    <div className="question-content">{question.content}</div>
                    {question.answer ? (
                      <div className="question-answer">
                        <div className="answer-label">已回答</div>
                        <div className="answer-content" style={{ whiteSpace: 'pre-wrap' }}>
                          {parseAnswer(question.answer).length > 200 
                            ? `${parseAnswer(question.answer).substring(0, 200)}...` 
                            : parseAnswer(question.answer)}
                        </div>
                        {question.answeredAt && (
                          <div className="answer-time">
                            {formatTimeAgo(question.answeredAt)}
                          </div>
                        )}
                        {parseAnswer(question.answer).length > 200 && (
                          <button
                            onClick={() => navigate(`/answer/${question._id}`, {
                              state: {
                                question: question.content,
                                answer: question.answer,
                                asker: question.asker.username,
                                answerer: question.answerer.username,
                                answeredAt: question.answeredAt
                              }
                            })}
                            className="btn btn-primary btn-sm"
                            style={{ marginTop: 12 }}
                          >
                            查看完整回答
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="question-status-pending">
                        <span className="status-icon">⏳</span>
                        <span>等待解答</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {showAnswererModal && (
        <div className="modal-overlay" onClick={() => setShowAnswererModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>设置解答人</h3>
            <p className="text-muted" style={{ marginBottom: 16 }}>
              选择星球成员作为解答人，他们可以回答用户的问题
            </p>
            {planet.members.length === 0 ? (
              <div className="empty-state" style={{ padding: 24 }}>
                <span className="empty-state-icon">👥</span>
                <div className="empty-state-text">还没有成员</div>
                <div className="empty-state-subtext">邀请成员加入星球</div>
              </div>
            ) : (
              <div className="checkbox-group">
                {planet.members.map((member) => (
                  <div 
                    key={member._id} 
                    className="checkbox-item"
                    onClick={() => toggleAnswererSelection(member._id)}
                  >
                    <input
                      type="checkbox"
                      checked={selectedAnswerers.includes(member._id)}
                      onChange={() => {}}
                    />
                    <label>{member.username}</label>
                  </div>
                ))}
              </div>
            )}
            <div className="action-buttons">
              <button onClick={handleSetAnswerers} className="btn btn-primary">
                保存
              </button>
              <button 
                onClick={() => {
                  setShowAnswererModal(false);
                  setSelectedAnswerers(planet.answerers.map((a: any) => a._id));
                }}
                className="btn btn-secondary"
              >
                取消
              </button>
            </div>
          </div>
        </div>
      )}

      {showQuestionModal && (
        <div className="modal-overlay" onClick={() => {
          setShowQuestionModal(false);
          setQuestionContent('');
          setSelectedAnswerer('');
          setShowAnswererDropdown(false);
        }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>提问</h3>
            <p className="text-muted" style={{ marginBottom: 16 }}>
              向解答人提出您的问题，获取专业的回答
            </p>
            <div className="form-group">
              <label>选择解答人</label>
              <div className="custom-select-wrapper">
                <div 
                  className="custom-select"
                  onClick={() => setShowAnswererDropdown(!showAnswererDropdown)}
                >
                  <span className={selectedAnswerer ? '' : 'placeholder'}>
                    {selectedAnswerer 
                      ? planet.answerers.find(a => a._id === selectedAnswerer)?.username 
                      : '请选择解答人'}
                  </span>
                  <span className="custom-select-arrow">▼</span>
                </div>
                {showAnswererDropdown && (
                  <div className="custom-select-dropdown">
                    {planet.answerers.filter(answerer => answerer._id !== user?._id).length === 0 ? (
                      <div className="custom-select-option disabled">暂无可选解答人</div>
                    ) : (
                      planet.answerers.filter(answerer => answerer._id !== user?._id).map((answerer) => (
                        <div
                          key={answerer._id}
                          className={`custom-select-option ${selectedAnswerer === answerer._id ? 'selected' : ''}`}
                          onClick={() => {
                            setSelectedAnswerer(answerer._id);
                            setShowAnswererDropdown(false);
                          }}
                        >
                          {answerer.username}
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            </div>
            <div className="form-group">
              <label>问题内容</label>
              <textarea
                value={questionContent}
                onChange={(e) => setQuestionContent(e.target.value)}
                placeholder="请输入您的问题..."
                rows={4}
              />
            </div>
            <div className="action-buttons">
              <button onClick={handleAskQuestion} className="btn btn-primary">
                提交
              </button>
              <button 
                onClick={() => {
                  setShowQuestionModal(false);
                  setQuestionContent('');
                  setSelectedAnswerer('');
                  setShowAnswererDropdown(false);
                }}
                className="btn btn-secondary"
              >
                取消
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PlanetDetail;
