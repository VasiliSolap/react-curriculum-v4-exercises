import { useContext, useState } from 'react';
import { SurveyContext } from '../SurveyContext';
import { QUESTION_TYPES } from '../surveyReducer';
import styles from '../StudentWork.module.css';

// Single answer option with its own controlled input
function OptionEditor({ questionId, option, index, canDelete }) {
  const [optionText, setOptionText] = useState(option);
  const { dispatch } = useContext(SurveyContext);

  const handleSaveOption = () => {
    if (!optionText.trim()) return;
    dispatch({
      type: 'UPDATE_OPTION_TEXT',
      payload: { questionId, optionIndex: index, newText: optionText.trim() },
    });
  };

  const handleDeleteOption = () => {
    dispatch({
      type: 'DELETE_OPTION_FROM_QUESTION',
      payload: { questionId, optionIndex: index },
    });
  };

  return (
    <li className={styles['option-item']}>
      <div className={styles['option-input-row']}>
        <input
          type="text"
          aria-label={`Option ${index + 1}`}
          className={styles['option-input']}
          value={optionText}
          onChange={(e) => setOptionText(e.target.value)}
        />
        <div className={styles['option-actions']}>
          <button
            type="button"
            className={styles['option-edit-btn']}
            onClick={handleSaveOption}
            disabled={!optionText.trim() || optionText === option}
          >
            Save
          </button>
          <button
            type="button"
            className={styles['option-delete-btn']}
            onClick={handleDeleteOption}
            disabled={!canDelete}
          >
            Delete
          </button>
        </div>
      </div>
    </li>
  );
}

// Question Item Component with Edit and Delete functionality
export function QuestionItem({ question }) {
  const [workingText, setWorkingText] = useState(question.question);
  const { state, dispatch } = useContext(SurveyContext);

  const isEditing = state.ui.editingQuestionId === question.id;
  const isMultipleChoice = question.type === QUESTION_TYPES.MULTIPLE_CHOICE;

  // Helper function to convert type to title case
  const formatQuestionType = (type) => {
    return type
      .split('-')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join('-');
  };

  const handleEdit = () => {
    if (isEditing) {
      handleCancel();
      return;
    }
    setWorkingText(question.question);
    dispatch({
      type: 'SET_EDITING_QUESTION',
      payload: { questionId: question.id },
    });
  };

  const handleCancel = () => {
    setWorkingText(question.question);
    dispatch({ type: 'SET_EDITING_QUESTION', payload: { questionId: null } });
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!workingText.trim()) return;
    dispatch({
      type: 'UPDATE_QUESTION_TEXT',
      payload: { id: question.id, newText: workingText.trim() },
    });
    dispatch({ type: 'SET_EDITING_QUESTION', payload: { questionId: null } });
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this question?')) {
      dispatch({ type: 'DELETE_QUESTION', payload: { id: question.id } });
    }
  };

  const handleAddOption = () => {
    const optionText = window.prompt('Enter new option text:');
    if (!optionText || !optionText.trim()) return;
    dispatch({
      type: 'ADD_OPTION_TO_QUESTION',
      payload: { questionId: question.id, optionText: optionText.trim() },
    });
  };

  return (
    <div
      className={`${styles['question-item']} ${isEditing ? styles['edit-mode'] : ''}`}
    >
      <div className={styles['question-header']}>
        <span className={styles['question-type']}>
          Question Type: {formatQuestionType(question.type)}
        </span>
        <div className={styles['question-actions']}>
          <button
            type="button"
            className={isEditing ? styles['cancel-btn'] : styles['edit-btn']}
            onClick={handleEdit}
          >
            {isEditing ? 'Cancel' : 'Edit'}
          </button>
          <button
            type="button"
            className={styles['delete-btn']}
            onClick={handleDelete}
          >
            Delete
          </button>
        </div>
      </div>

      <div className={styles['question-content']}>
        {isEditing ? (
          <form onSubmit={handleSave}>
            <input
              type="text"
              aria-label="Question text"
              className={styles['question-input']}
              value={workingText}
              onChange={(e) => setWorkingText(e.target.value)}
            />
            <button
              type="submit"
              className={styles['save-btn']}
              disabled={!workingText.trim()}
            >
              Save
            </button>
            <button
              type="button"
              className={styles['cancel-btn']}
              onClick={handleCancel}
            >
              Cancel
            </button>
          </form>
        ) : (
          <h3>{question.question}</h3>
        )}
      </div>

      {isMultipleChoice && (
        <div className={styles['options-section']}>
          <h4>Answer Options:</h4>
          <ul>
            {question.options.map((option, index) =>
              isEditing ? (
                <OptionEditor
                  key={`${index}-${option}`}
                  questionId={question.id}
                  option={option}
                  index={index}
                  canDelete={question.options.length > 2}
                />
              ) : (
                <li key={index} className={styles['option-item']}>
                  <span className={styles['option-text']}>{option}</span>
                </li>
              )
            )}
          </ul>
          {isEditing && (
            <button
              type="button"
              className={styles['add-option-btn']}
              onClick={handleAddOption}
            >
              + Add Option
            </button>
          )}
        </div>
      )}
    </div>
  );
}
