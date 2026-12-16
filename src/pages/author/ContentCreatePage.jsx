import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { contentApi } from '../../api/contentApi';
import ErrorAlert from '../../components/common/ErrorAlert';
import { useToast } from '../../components/common/ToastContext';
import ContentForm from '../../components/content/ContentForm';
import { extractApiError } from '../../utils/errorUtils';

export default function ContentCreatePage() {
  const navigate = useNavigate();
  const toast = useToast();

  const [submittingAction, setSubmittingAction] = useState(null);
  const [apiError, setApiError] = useState('');

  const handleSaveDraft = async (payload) => {
    setApiError('');
    setSubmittingAction('draft');
    try {
      const created = await contentApi.createDraft(payload);
      toast.success(`Draft "${created.title}" saved.`);
      navigate(`/author/contents/${created.id}`, { replace: true });
    } catch (err) {
      setApiError(extractApiError(err, 'Unable to save draft.'));
    } finally {
      setSubmittingAction(null);
    }
  };

  const handleSaveAndSubmit = async (payload) => {
    setApiError('');
    setSubmittingAction('submit');
    let created = null;
    try {
      created = await contentApi.createDraft(payload);
      const submitted = await contentApi.submitContent(created.id);
      toast.success(`"${submitted.title}" created and submitted for editorial review.`);
      navigate(`/author/contents/${submitted.id}`, { replace: true });
    } catch (err) {
      if (created?.id) {
        toast.info('Draft was saved, but submission failed. You can submit it from the detail page.');
        navigate(`/author/contents/${created.id}`, { replace: true });
        return;
      }
      setApiError(extractApiError(err, 'Unable to create and submit content.'));
    } finally {
      setSubmittingAction(null);
    }
  };

  return (
    <>
      <div className="page-header">
        <div>
          <Link to="/author/contents" className="btn btn-ghost btn-sm" style={{ marginBottom: 8, paddingLeft: 0 }}>
            <ArrowLeft size={14} />
            Back to My Content
          </Link>
          <h1 className="page-title">Create New Content</h1>
          <p className="page-subtitle">
            Save your article as a Draft to continue editing later, or submit it directly to
            editors for review.
          </p>
        </div>
      </div>

      <ErrorAlert title="Could not save content" message={apiError} />

      <div className="card">
        <div className="card-body">
          <ContentForm
            mode="create"
            submittingAction={submittingAction}
            onSaveDraft={handleSaveDraft}
            onSaveAndSubmit={handleSaveAndSubmit}
            onCancel={() => navigate('/author/contents')}
          />
        </div>
      </div>
    </>
  );
}
