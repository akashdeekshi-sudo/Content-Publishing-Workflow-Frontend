import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Lock, ShieldAlert } from 'lucide-react';
import { contentApi } from '../../api/contentApi';
import ErrorAlert from '../../components/common/ErrorAlert';
import { DetailSkeleton } from '../../components/common/LoadingSkeleton';
import StatusBadge from '../../components/common/StatusBadge';
import { useToast } from '../../components/common/ToastContext';
import ContentForm from '../../components/content/ContentForm';
import { CONTENT_STATUS } from '../../utils/constants';
import { extractApiError } from '../../utils/errorUtils';

export default function ContentEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saveError, setSaveError] = useState('');
  const [submittingAction, setSubmittingAction] = useState(null);

  const loadContent = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await contentApi.getMyContentById(id);
      setContent(data);
    } catch (err) {
      setLoadError(extractApiError(err, 'Failed to load content for editing.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  const handleSaveDraft = async (payload) => {
    if (!content || content.status !== CONTENT_STATUS.DRAFT) {
      setSaveError(
        content?.status === CONTENT_STATUS.PUBLISHED
          ? 'Published content cannot be edited.'
          : 'Only draft content can be edited.'
      );
      return;
    }

    setSaveError('');
    setSubmittingAction('draft');
    try {
      const updated = await contentApi.updateDraft(id, payload);
      toast.success(`Draft "${updated.title}" updated.`);
      navigate(`/author/contents/${updated.id}`, { replace: true });
    } catch (err) {
      setSaveError(extractApiError(err, 'Unable to update draft.'));
      // Refresh current backend status in case it changed concurrently
      loadContent();
    } finally {
      setSubmittingAction(null);
    }
  };

  const handleSaveAndSubmit = async (payload) => {
    if (!content || content.status !== CONTENT_STATUS.DRAFT) {
      setSaveError(
        content?.status === CONTENT_STATUS.PUBLISHED
          ? 'Published content cannot be edited.'
          : 'Only draft content can be edited.'
      );
      return;
    }

    setSaveError('');
    setSubmittingAction('submit');
    try {
      await contentApi.updateDraft(id, payload);
      const submitted = await contentApi.submitContent(id);
      toast.success(`"${submitted.title}" updated and submitted for editorial review.`);
      navigate(`/author/contents/${submitted.id}`, { replace: true });
    } catch (err) {
      setSaveError(extractApiError(err, 'Unable to save and submit content.'));
      loadContent();
    } finally {
      setSubmittingAction(null);
    }
  };

  if (loading) {
    return (
      <>
        <div className="page-header">
          <h1 className="page-title">Edit Draft</h1>
        </div>
        <DetailSkeleton />
      </>
    );
  }

  if (loadError) {
    return (
      <>
        <Link to="/author/contents" className="btn btn-ghost btn-sm" style={{ alignSelf: 'flex-start', paddingLeft: 0 }}>
          <ArrowLeft size={14} />
          Back to My Content
        </Link>
        <ErrorAlert message={loadError} onRetry={loadContent} />
      </>
    );
  }

  const isPublished = content?.status === CONTENT_STATUS.PUBLISHED;
  const isEditable = content?.status === CONTENT_STATUS.DRAFT;

  if (!isEditable) {
    return (
      <>
        <div className="page-header">
          <div>
            <Link
              to={`/author/contents/${id}`}
              className="btn btn-ghost btn-sm"
              style={{ marginBottom: 8, paddingLeft: 0 }}
            >
              <ArrowLeft size={14} />
              Back to Content Details
            </Link>
            <h1 className="page-title">Editing Not Permitted</h1>
          </div>
          <StatusBadge status={content?.status} />
        </div>

        <div className="card">
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: 28 }}>
            <div className="alert alert-danger" role="alert">
              {isPublished ? (
                <Lock size={18} className="alert-icon" />
              ) : (
                <ShieldAlert size={18} className="alert-icon" />
              )}
              <div className="alert-content">
                <div className="alert-title">
                  {isPublished
                    ? 'Published Content Is Permanently Immutable'
                    : `Content in ${content?.status} Status Cannot Be Edited`}
                </div>
                <div>
                  {isPublished
                    ? 'Once an article is published, it is locked by both the workflow rules and the backend API (409 Conflict) to preserve publication integrity.'
                    : 'Only content in DRAFT status can be modified. Submitted and rejected records are read-only.'}
                </div>
              </div>
            </div>

            <div>
              <Link to={`/author/contents/${id}`} className="btn btn-primary">
                <ArrowLeft size={15} />
                View Read-Only Article
              </Link>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="page-header">
        <div>
          <Link
            to={`/author/contents/${id}`}
            className="btn btn-ghost btn-sm"
            style={{ marginBottom: 8, paddingLeft: 0 }}
          >
            <ArrowLeft size={14} />
            Back to Content Details
          </Link>
          <h1 className="page-title">Edit Draft</h1>
          <p className="page-subtitle">Refine your draft before submitting it to an editor.</p>
        </div>
        <StatusBadge status={content.status} />
      </div>

      <ErrorAlert title="Unable to save changes" message={saveError} />

      <div className="card">
        <div className="card-body">
          <ContentForm
            mode="edit"
            initialTitle={content.title}
            initialBody={content.body}
            submittingAction={submittingAction}
            onSaveDraft={handleSaveDraft}
            onSaveAndSubmit={handleSaveAndSubmit}
            onCancel={() => navigate(`/author/contents/${id}`)}
          />
        </div>
      </div>
    </>
  );
}
