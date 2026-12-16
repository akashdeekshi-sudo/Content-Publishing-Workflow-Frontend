import { useEffect, useState } from 'react';
import { AlertCircle, Loader2, Save, Send } from 'lucide-react';
import { CONTENT_LIMITS } from '../../utils/constants';
import { countWords } from '../../utils/formatters';

export default function ContentForm({
  initialTitle = '',
  initialBody = '',
  mode = 'create',
  submittingAction = null,
  onSaveDraft,
  onSaveAndSubmit,
  onCancel,
}) {
  const [title, setTitle] = useState(initialTitle);
  const [body, setBody] = useState(initialBody);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setTitle(initialTitle);
    setBody(initialBody);
    setErrors({});
  }, [initialTitle, initialBody]);

  const validate = () => {
    const nextErrors = {};
    const trimmedTitle = title.trim();
    const trimmedBody = body.trim();

    if (!trimmedTitle) {
      nextErrors.title = 'Title is required.';
    } else if (trimmedTitle.length > CONTENT_LIMITS.TITLE_MAX) {
      nextErrors.title = `Title must be ${CONTENT_LIMITS.TITLE_MAX} characters or fewer.`;
    }

    if (!trimmedBody) {
      nextErrors.body = 'Content body is required.';
    } else if (body.length > CONTENT_LIMITS.BODY_MAX) {
      nextErrors.body = `Body must be ${CONTENT_LIMITS.BODY_MAX.toLocaleString()} characters or fewer.`;
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleAction = (actionFn) => {
    if (!validate()) return;
    actionFn({ title: title.trim(), body });
  };

  const isBusy = Boolean(submittingAction);
  const wordCount = countWords(body);

  return (
    <form
      className="form-stack"
      onSubmit={(e) => {
        e.preventDefault();
        handleAction(onSaveDraft);
      }}
      noValidate
    >
      <div className="form-field">
        <div className="form-label-row">
          <label htmlFor="content-title" className="form-label">
            Title *
          </label>
          <span
            className={`form-counter ${title.trim().length > CONTENT_LIMITS.TITLE_MAX ? 'warn' : ''}`}
          >
            {title.length}/{CONTENT_LIMITS.TITLE_MAX}
          </span>
        </div>
        <input
          id="content-title"
          type="text"
          className={`input ${errors.title ? 'has-error' : ''}`}
          placeholder="Enter a clear, descriptive headline..."
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
          }}
          maxLength={CONTENT_LIMITS.TITLE_MAX + 20}
          disabled={isBusy}
        />
        {errors.title && (
          <div className="field-error">
            <AlertCircle size={13} />
            {errors.title}
          </div>
        )}
      </div>

      <div className="form-field">
        <div className="form-label-row">
          <label htmlFor="content-body" className="form-label">
            Content Body *
          </label>
          <span className={`form-counter ${body.length > CONTENT_LIMITS.BODY_MAX ? 'warn' : ''}`}>
            {wordCount.toLocaleString()} words · {body.length.toLocaleString()}/
            {CONTENT_LIMITS.BODY_MAX.toLocaleString()} chars
          </span>
        </div>
        <textarea
          id="content-body"
          className={`textarea ${errors.body ? 'has-error' : ''}`}
          style={{ minHeight: 300 }}
          placeholder="Write your article or publication content here..."
          value={body}
          onChange={(e) => {
            setBody(e.target.value);
            if (errors.body) setErrors((prev) => ({ ...prev, body: undefined }));
          }}
          disabled={isBusy}
        />
        {errors.body && (
          <div className="field-error">
            <AlertCircle size={13} />
            {errors.body}
          </div>
        )}
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
          paddingTop: 8,
          borderTop: '1px solid var(--color-border)',
        }}
      >
        <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={isBusy}>
          Cancel
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <button type="submit" className="btn btn-secondary" disabled={isBusy}>
            {submittingAction === 'draft' ? (
              <Loader2 size={15} className="spin" />
            ) : (
              <Save size={15} />
            )}
            {mode === 'edit' ? 'Save Draft Changes' : 'Save as Draft'}
          </button>

          {onSaveAndSubmit && (
            <button
              type="button"
              className="btn btn-accent"
              disabled={isBusy}
              onClick={() => handleAction(onSaveAndSubmit)}
            >
              {submittingAction === 'submit' ? (
                <Loader2 size={15} className="spin" />
              ) : (
                <Send size={15} />
              )}
              {mode === 'edit' ? 'Save & Submit for Review' : 'Create & Submit for Review'}
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
