import React, { useState, useEffect, useMemo } from 'react';
import {
  FileText,
  Plus,
  PencilSimple as Edit,
  Trash as Trash2,
  Globe,
  Eye,
  UploadSimple as Upload,
  X,
  CircleNotch as Loader2,
  ArrowLeft,
  ArrowsClockwise as RefreshCw,
  CheckCircle,
  Warning as AlertTriangle,
  User,
  TextB as Bold,
  TextItalic as Italic,
  LinkSimple as Link2,
  ListBullets as List,
  Code,
  Quotes as Quote,
  WarningCircle as AlertCircle,
  Image,
  ArrowUpRight,
} from '@phosphor-icons/react';
import api from '../../../api/axios';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import ImageExtension from '@tiptap/extension-image';

const CATEGORIES = [
  'Announcements',
  'Product Updates',
  'How It Works',
  'Vendor Stories',
  'AI & Commerce',
  'For Founders',
];

const CATEGORY_GUIDES = {
  Announcements: 'Product launches, funding news, major milestones, new features',
  'Product Updates': 'Changelog-style posts, new integrations, improvements, fixes',
  'How It Works': 'Tutorials, walkthroughs, vendor guides, onboarding tips',
  'Vendor Stories': 'Real vendor success stories, case studies, testimonials',
  'AI & Commerce': 'Thought leadership on AI, social commerce, African market trends',
  'For Founders': 'Startup journey posts, behind the scenes, building in public',
};

const DEFAULT_AUTHORS = [
  { name: 'Omobolaji Durojaiye', role: 'Co-Founder & CTO', image: '' },
  { name: 'Temidayo Aderibigbe', role: 'Co-Founder & CEO', image: '' },
  { name: 'Euodia Peleg', role: 'Co-Founder & CMO', image: '' },
  { name: 'Kasi Team', role: 'Editorial', image: '' },
];

/**
 * Isolated Rich Text Editor child component.
 * Keyed by post ID (`new` vs `post.id`) and mounted ONLY while editing so Tiptap v3
 * never calls `editor.getHTML()` before ProseMirror's schema is initialized.
 */
const BlogRichTextEditor = ({ initialContent, onChange, hidden }) => {
  const [inlineUploading, setInlineUploading] = useState(false);

  const extensions = useMemo(
    () => [
      // StarterKit v3 includes Link out-of-the-box — configure it inline so there is no duplicate 'link' warning
      StarterKit.configure({
        link: {
          openOnClick: false,
          HTMLAttributes: {
            class: 'text-[#1A7A4A] underline font-semibold',
          },
        },
      }),
      ImageExtension.configure({
        HTMLAttributes: {
          class: 'rounded-2xl max-h-[420px] object-cover mx-auto my-6 shadow-sm block max-w-full',
        },
      }),
    ],
    []
  );

  const editor = useEditor({
    extensions,
    content: initialContent || '',
    immediatelyRender: false,
    onUpdate: ({ editor: ed }) => {
      if (ed && !ed.isDestroyed && ed.schema) {
        onChange(ed.getHTML());
      }
    },
  });

  const handleInlineImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const uploadData = new FormData();
    uploadData.append('file', file);

    try {
      setInlineUploading(true);
      const res = await api.post('/api/blog/admin/upload-image', uploadData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (editor && !editor.isDestroyed) {
        editor.chain().focus().setImage({ src: res.data.url, alt: file.name }).run();
      }
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to upload image. Ensure the file is under 5MB.');
    } finally {
      setInlineUploading(false);
      e.target.value = '';
    }
  };

  if (hidden) {
    return null;
  }

  if (!editor) {
    return (
      <div className="flex items-center justify-center p-12 bg-[#F4F6F1] rounded-2xl">
        <Loader2 className="w-5 h-5 animate-spin text-[#1A7A4A] mr-2" />
        <span className="text-sm text-[#4E5851]">Initializing editor...</span>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="border border-[#E4E8DF] dark:border-gray-700 rounded-2xl overflow-hidden focus-within:ring-2 focus-within:ring-[#1A7A4A]/30 bg-[#F4F6F1]/50 dark:bg-gray-900">
        {/* Editor Toolbar */}
        <div className="flex flex-wrap items-center gap-1 p-2.5 bg-white dark:bg-gray-800 border-b border-[#E4E8DF] dark:border-gray-700">
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBold().run()}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              editor.isActive('bold')
                ? 'bg-[#CCF4E8] text-[#0F5533]'
                : 'hover:bg-[#ECEFE8] dark:hover:bg-gray-700 text-[#2C352E] dark:text-gray-300'
            }`}
            title="Bold (Ctrl+B)"
          >
            <Bold size={16} />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleItalic().run()}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              editor.isActive('italic')
                ? 'bg-[#CCF4E8] text-[#0F5533]'
                : 'hover:bg-[#ECEFE8] dark:hover:bg-gray-700 text-[#2C352E] dark:text-gray-300'
            }`}
            title="Italic (Ctrl+I)"
          >
            <Italic size={16} />
          </button>
          <div className="w-[1px] h-4 bg-[#E4E8DF] dark:bg-gray-700 mx-1" />
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
            className={`px-2 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              editor.isActive('heading', { level: 2 })
                ? 'bg-[#CCF4E8] text-[#0F5533]'
                : 'hover:bg-[#ECEFE8] dark:hover:bg-gray-700 text-[#2C352E] dark:text-gray-300'
            }`}
            title="Heading 2"
          >
            H2
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
            className={`px-2 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              editor.isActive('heading', { level: 3 })
                ? 'bg-[#CCF4E8] text-[#0F5533]'
                : 'hover:bg-[#ECEFE8] dark:hover:bg-gray-700 text-[#2C352E] dark:text-gray-300'
            }`}
            title="Heading 3"
          >
            H3
          </button>
          <div className="w-[1px] h-4 bg-[#E4E8DF] dark:bg-gray-700 mx-1" />
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              editor.isActive('bulletList')
                ? 'bg-[#CCF4E8] text-[#0F5533]'
                : 'hover:bg-[#ECEFE8] dark:hover:bg-gray-700 text-[#2C352E] dark:text-gray-300'
            }`}
            title="Bullet List"
          >
            <List size={16} />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              editor.isActive('blockquote')
                ? 'bg-[#CCF4E8] text-[#0F5533]'
                : 'hover:bg-[#ECEFE8] dark:hover:bg-gray-700 text-[#2C352E] dark:text-gray-300'
            }`}
            title="Blockquote"
          >
            <Quote size={16} />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleCode().run()}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              editor.isActive('code')
                ? 'bg-[#CCF4E8] text-[#0F5533]'
                : 'hover:bg-[#ECEFE8] dark:hover:bg-gray-700 text-[#2C352E] dark:text-gray-300'
            }`}
            title="Inline Code"
          >
            <Code size={16} />
          </button>
          <div className="w-[1px] h-4 bg-[#E4E8DF] dark:bg-gray-700 mx-1" />
          <button
            type="button"
            onClick={() => {
              const previousUrl = editor.getAttributes('link').href;
              const url = window.prompt('Enter Link URL:', previousUrl || 'https://');
              if (url === null) return;
              if (url === '') {
                editor.chain().focus().extendMarkRange('link').unsetLink().run();
                return;
              }
              editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
            }}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              editor.isActive('link')
                ? 'bg-[#CCF4E8] text-[#0F5533]'
                : 'hover:bg-[#ECEFE8] dark:hover:bg-gray-700 text-[#2C352E] dark:text-gray-300'
            }`}
            title="Insert Link"
          >
            <Link2 size={16} />
          </button>

          <button
            type="button"
            onClick={() => {
              editor.chain().focus().toggleBlockquote().insertContent('<strong>NOTE:</strong> ').run();
            }}
            className="px-2.5 py-1 hover:bg-[#CCF4E8]/60 rounded-lg text-xs font-semibold text-[#1A7A4A] transition-colors flex items-center gap-1 cursor-pointer"
            title="Insert Note Callout"
          >
            <AlertCircle size={13} /> Callout
          </button>

          <div className="w-[1px] h-4 bg-[#E4E8DF] dark:bg-gray-700 mx-1" />

          {/* Inline Image Uploader */}
          <label
            className="px-2.5 py-1 hover:bg-[#ECEFE8] dark:hover:bg-gray-700 rounded-lg text-[#0B0F0C] dark:text-gray-200 transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
            title="Insert image inside article"
          >
            {inlineUploading ? (
              <Loader2 size={14} className="animate-spin text-[#1A7A4A]" />
            ) : (
              <Image size={14} className="text-[#1A7A4A]" />
            )}
            <span>Insert Image</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleInlineImageUpload}
              className="hidden"
              disabled={inlineUploading}
            />
          </label>
        </div>

        <EditorContent editor={editor} className="bg-white dark:bg-gray-900" />
      </div>
      <p className="text-[11px] text-[#4E5851]">
        Tip: Use <strong>H2</strong> and <strong>H3</strong> headings to automatically generate the Table of Contents on{' '}
        <span className="font-mono">blog.usekasi.com</span>.
      </p>
    </div>
  );
};

const AdminBlog = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('write');
  const [currentPost, setCurrentPost] = useState(null);
  const [editorSessionKey, setEditorSessionKey] = useState(0);

  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    summary: '',
    content: '',
    featured_image: '',
    category: 'Announcements',
    read_time: 5,
    author_name: 'Omobolaji Durojaiye',
    author_role: 'Co-Founder & CTO',
    author_image: '',
    status: 'draft',
  });

  const [imageUploading, setImageUploading] = useState({ featured: false, author: false });
  const [submitLoading, setSubmitLoading] = useState(false);

  const uniqueAuthors = useMemo(() => {
    const list = [...DEFAULT_AUTHORS];
    const seen = new Set(DEFAULT_AUTHORS.map((a) => a.name.toLowerCase()));
    posts.forEach((post) => {
      if (post.author_name) {
        const nameLower = post.author_name.trim().toLowerCase();
        if (!seen.has(nameLower)) {
          seen.add(nameLower);
          list.push({
            name: post.author_name,
            role: post.author_role || '',
            image: post.author_image || '',
          });
        }
      }
    });
    return list;
  }, [posts]);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.get('/api/blog/admin/posts');
      setPosts(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Failed to load blog posts.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleTitleChange = (e) => {
    const title = e.target.value;
    const generatedSlug = title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-');

    setFormData((prev) => ({
      ...prev,
      title,
      slug: currentPost ? prev.slug : generatedSlug,
    }));
  };

  const handleImageUpload = async (e, type) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const uploadData = new FormData();
    uploadData.append('file', file);

    try {
      setImageUploading((prev) => ({ ...prev, [type]: true }));
      const res = await api.post('/api/blog/admin/upload-image', uploadData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (type === 'featured') {
        setFormData((prev) => ({ ...prev, featured_image: res.data.url }));
      } else {
        setFormData((prev) => ({ ...prev, author_image: res.data.url }));
      }
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to upload image. Make sure image is under 5MB.');
    } finally {
      setImageUploading((prev) => ({ ...prev, [type]: false }));
      e.target.value = '';
    }
  };

  const startCreate = () => {
    setCurrentPost(null);
    setFormData({
      title: '',
      slug: '',
      summary: '',
      content: '',
      featured_image: '',
      category: 'Announcements',
      read_time: 5,
      author_name: 'Omobolaji Durojaiye',
      author_role: 'Co-Founder & CTO',
      author_image: '',
      status: 'draft',
    });
    setEditorSessionKey((k) => k + 1);
    setIsEditing(true);
    setActiveTab('write');
  };

  const startEdit = (post) => {
    setCurrentPost(post);
    setFormData({
      title: post.title || '',
      slug: post.slug || '',
      summary: post.summary || '',
      content: post.content || '',
      featured_image: post.featured_image || '',
      category: post.category || 'Announcements',
      read_time: post.read_time || 5,
      author_name: post.author_name || 'Omobolaji Durojaiye',
      author_role: post.author_role || 'Co-Founder & CTO',
      author_image: post.author_image || '',
      status: post.status || 'draft',
    });
    setEditorSessionKey((k) => k + 1);
    setIsEditing(true);
    setActiveTab('write');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const plainContent = (formData.content || '').replace(/<[^>]*>/g, '').trim();
    if (!formData.title.trim() || !formData.slug.trim() || (!plainContent && !formData.content.includes('<img'))) {
      alert('Title, Slug, and Article Content are required.');
      return;
    }

    try {
      setSubmitLoading(true);
      setError('');
      if (currentPost) {
        await api.put(`/api/blog/admin/posts/${currentPost.id}`, formData);
      } else {
        await api.post('/api/blog/admin/posts', formData);
      }
      setIsEditing(false);
      fetchPosts();
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Failed to save blog post.');
      window.scrollTo(0, 0);
    } finally {
      setSubmitLoading(false);
    }
  };

  const deletePost = async (id) => {
    if (!window.confirm('Are you sure you want to delete this blog post?')) return;
    try {
      await api.delete(`/api/blog/admin/posts/${id}`);
      fetchPosts();
    } catch {
      alert('Failed to delete blog post.');
    }
  };

  const togglePublish = async (post) => {
    const newStatus = post.status === 'published' ? 'draft' : 'published';
    const action = newStatus === 'published' ? 'publish' : 'unpublish';
    if (!window.confirm(`Are you sure you want to ${action} this post?`)) return;

    try {
      await api.put(`/api/blog/admin/posts/${post.id}`, { status: newStatus });
      fetchPosts();
    } catch {
      alert('Failed to update status.');
    }
  };

  if (isEditing) {
    const selectedAuthorIdx = uniqueAuthors.findIndex(
      (a) => a.name.toLowerCase().trim() === (formData.author_name || '').toLowerCase().trim()
    );

    return (
      <div className="space-y-6 animate-in fade-in duration-300">
        {/* Editor Header */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 border-b pb-4 border-[#E4E8DF] dark:border-gray-800">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="p-2 hover:bg-[#ECEFE8] dark:hover:bg-gray-800 rounded-full text-[#4E5851] hover:text-[#0B0F0C] transition-colors cursor-pointer"
            >
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 className="text-xl font-bold text-[#0B0F0C] dark:text-white tracking-tight">
                {currentPost ? 'Edit Blog Article' : 'Write New Blog Article'}
              </h1>
              <p className="text-xs text-[#4E5851] dark:text-gray-400">
                {currentPost ? `Editing /article/${currentPost.slug}` : 'Publish directly to blog.usekasi.com'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setFormData((prev) => ({ ...prev, status: 'draft' }))}
              type="button"
              className={`px-4 py-2 text-xs font-semibold rounded-full border transition-all cursor-pointer ${
                formData.status === 'draft'
                  ? 'bg-[#0B0F0C] text-white border-[#0B0F0C]'
                  : 'bg-white text-[#4E5851] border-[#E4E8DF] hover:bg-[#ECEFE8] dark:bg-gray-900 dark:border-gray-700'
              }`}
            >
              Draft
            </button>
            <button
              onClick={() => setFormData((prev) => ({ ...prev, status: 'published' }))}
              type="button"
              className={`px-4 py-2 text-xs font-semibold rounded-full border transition-all flex items-center gap-1.5 cursor-pointer ${
                formData.status === 'published'
                  ? 'bg-[#1A7A4A] text-white border-[#1A7A4A]'
                  : 'bg-white text-[#4E5851] border-[#E4E8DF] hover:bg-[#ECEFE8] dark:bg-gray-900 dark:border-gray-700'
              }`}
            >
              <Globe size={14} /> Published Live
            </button>
          </div>
        </div>

        {error && (
          <div className="p-4 bg-[#FEF3F2] text-[#D92D20] rounded-2xl flex items-start gap-2 border border-[#D92D20]/20 text-sm">
            <AlertTriangle className="shrink-0 mt-0.5" size={18} />
            <div>
              <span className="font-bold">Error saving article:</span> {error}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content Area */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl border border-[#E4E8DF] dark:border-gray-700/60 space-y-4 shadow-2xs">
              <div>
                <label className="block text-[11px] font-bold text-[#4E5851] uppercase tracking-wider mb-1.5">
                  Article Headline
                </label>
                <input
                  required
                  type="text"
                  value={formData.title}
                  onChange={handleTitleChange}
                  className="w-full px-4 py-3 border border-[#CFD6C8] dark:border-gray-700 rounded-2xl bg-[#F4F6F1]/50 dark:bg-gray-900 focus:bg-white focus:border-[#1A7A4A] focus:ring-2 focus:ring-[#1A7A4A]/15 outline-none text-[#0B0F0C] dark:text-white font-semibold text-lg transition-all"
                  placeholder="e.g. How Nigerian social sellers close 3x more DMs on WhatsApp"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-[#4E5851] uppercase tracking-wider mb-1.5">
                    URL Slug
                  </label>
                  <input
                    required
                    type="text"
                    value={formData.slug}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        slug: e.target.value
                          .toLowerCase()
                          .replace(/[^a-z0-9\s-]/g, '')
                          .replace(/\s+/g, '-'),
                      })
                    }
                    className="w-full px-4 py-2.5 border border-[#CFD6C8] dark:border-gray-700 rounded-xl bg-[#F4F6F1]/50 dark:bg-gray-900 focus:bg-white focus:border-[#1A7A4A] outline-none text-[#0B0F0C] dark:text-white font-mono text-xs"
                    placeholder="how-nigerian-sellers-close-more-dms"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#4E5851] uppercase tracking-wider mb-1.5">
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-4 py-2.5 border border-[#CFD6C8] dark:border-gray-700 rounded-xl bg-[#F4F6F1]/50 dark:bg-gray-900 focus:bg-white focus:border-[#1A7A4A] outline-none text-[#0B0F0C] dark:text-white text-sm"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <p className="mt-1 text-[11px] text-[#4E5851]">{CATEGORY_GUIDES[formData.category] || ''}</p>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#4E5851] uppercase tracking-wider mb-1.5">
                  Summary / Deck
                </label>
                <textarea
                  value={formData.summary}
                  onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                  className="w-full px-4 py-2.5 border border-[#CFD6C8] dark:border-gray-700 rounded-2xl bg-[#F4F6F1]/50 dark:bg-gray-900 focus:bg-white focus:border-[#1A7A4A] outline-none text-[#0B0F0C] dark:text-white text-sm"
                  rows={2}
                  placeholder="Concise 1–2 sentence takeaway shown on article cards and SEO meta tags..."
                />
              </div>
            </div>

            {/* Rich Text Editor Card */}
            <div className="bg-white dark:bg-gray-800 rounded-3xl border border-[#E4E8DF] dark:border-gray-700/60 overflow-hidden flex flex-col shadow-2xs">
              <style
                dangerouslySetInnerHTML={{
                  __html: `
                .ProseMirror {
                  outline: none;
                  min-height: 420px;
                  padding: 1.5rem;
                  font-family: inherit;
                  color: #0B0F0C;
                }
                .dark .ProseMirror { color: #F4F6F1; }
                .ProseMirror p { margin: 0.75rem 0; line-height: 1.7; }
                .ProseMirror h2 {
                  font-size: 1.5rem;
                  font-weight: 700;
                  margin-top: 1.75rem;
                  margin-bottom: 0.75rem;
                  border-bottom: 1px solid #E4E8DF;
                  padding-bottom: 0.3rem;
                }
                .ProseMirror h3 {
                  font-size: 1.2rem;
                  font-weight: 700;
                  margin-top: 1.4rem;
                  margin-bottom: 0.5rem;
                }
                .ProseMirror ul { list-style-type: disc; padding-left: 1.5rem; margin: 0.75rem 0; }
                .ProseMirror ol { list-style-type: decimal; padding-left: 1.5rem; margin: 0.75rem 0; }
                .ProseMirror li { margin: 0.25rem 0; }
                .ProseMirror blockquote {
                  border-left: 4px solid #1A7A4A;
                  background-color: #F4F6F1;
                  padding: 0.85rem 1.1rem;
                  margin: 1rem 0;
                  border-radius: 0 0.75rem 0.75rem 0;
                }
                .ProseMirror code {
                  font-family: ui-monospace, monospace;
                  background-color: #ECEFE8;
                  padding: 0.15rem 0.35rem;
                  border-radius: 0.35rem;
                  color: #0F5533;
                }
                .ProseMirror a { color: #1A7A4A; text-decoration: underline; font-weight: 600; }
                .ProseMirror img {
                  border-radius: 1rem;
                  margin: 1.5rem auto;
                  max-width: 100%;
                  display: block;
                }
              `,
                }}
              />

              {/* Tab Header */}
              <div className="flex border-b border-[#E4E8DF] dark:border-gray-700 bg-[#F4F6F1]/70 dark:bg-gray-900/50 px-5">
                <button
                  type="button"
                  onClick={() => setActiveTab('write')}
                  className={`px-4 py-3 text-xs font-bold border-b-2 transition-all cursor-pointer ${
                    activeTab === 'write'
                      ? 'border-[#1A7A4A] text-[#1A7A4A]'
                      : 'border-transparent text-[#4E5851] hover:text-[#0B0F0C]'
                  }`}
                >
                  Write Content
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('preview')}
                  className={`px-4 py-3 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 cursor-pointer ${
                    activeTab === 'preview'
                      ? 'border-[#1A7A4A] text-[#1A7A4A]'
                      : 'border-transparent text-[#4E5851] hover:text-[#0B0F0C]'
                  }`}
                >
                  <Eye size={14} /> Live Preview
                </button>
              </div>

              <div className="p-5 min-h-[420px]">
                <BlogRichTextEditor
                  key={`${currentPost?.id || 'new'}-${editorSessionKey}`}
                  initialContent={formData.content}
                  onChange={(html) => setFormData((prev) => ({ ...prev, content: html }))}
                  hidden={activeTab !== 'write'}
                />

                {activeTab === 'preview' && (
                  <div
                    className="prose max-w-none p-6 bg-[#F4F6F1]/50 dark:bg-gray-900 border border-[#E4E8DF] dark:border-gray-800 rounded-2xl min-h-[420px] select-text"
                    dangerouslySetInnerHTML={{
                      __html: formData.content || '<p class="text-gray-400">Nothing written yet...</p>',
                    }}
                  />
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Cover, Author & Publish */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl border border-[#E4E8DF] dark:border-gray-700/60 space-y-4 shadow-2xs">
              <h3 className="text-sm font-bold text-[#0B0F0C] dark:text-white">Cover Photo</h3>

              {formData.featured_image ? (
                <div className="relative rounded-2xl overflow-hidden border border-[#E4E8DF] dark:border-gray-700 group">
                  <img src={formData.featured_image} alt="Featured cover" className="w-full h-40 object-cover" />
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, featured_image: '' })}
                    className="absolute top-2 right-2 p-1.5 bg-black/75 hover:bg-black text-white rounded-full transition-colors cursor-pointer"
                  >
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <label className="border-2 border-dashed border-[#CFD6C8] dark:border-gray-700 hover:border-[#1A7A4A] rounded-2xl h-40 flex flex-col items-center justify-center cursor-pointer transition-colors bg-[#F4F6F1]/60 dark:bg-gray-900">
                  {imageUploading.featured ? (
                    <Loader2 className="w-7 h-7 text-[#1A7A4A] animate-spin" />
                  ) : (
                    <>
                      <Upload size={22} className="text-[#4E5851] mb-1.5" />
                      <span className="text-xs font-bold text-[#0B0F0C] dark:text-gray-200">Upload Cover Photo</span>
                      <span className="text-[11px] text-[#4E5851] mt-0.5">PNG, JPG, WebP up to 5MB</span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, 'featured')}
                    className="hidden"
                    disabled={imageUploading.featured}
                  />
                </label>
              )}

              <div>
                <label className="block text-[11px] font-bold text-[#4E5851] uppercase mb-1">
                  Or Direct Image URL
                </label>
                <input
                  type="text"
                  value={formData.featured_image}
                  onChange={(e) => setFormData({ ...formData, featured_image: e.target.value })}
                  className="w-full px-3 py-2 border border-[#CFD6C8] dark:border-gray-700 rounded-xl bg-[#F4F6F1]/50 dark:bg-gray-900 text-xs text-[#0B0F0C] dark:text-white outline-none focus:border-[#1A7A4A]"
                  placeholder="https://res.cloudinary.com/..."
                />
              </div>
            </div>

            {/* Author Settings */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl border border-[#E4E8DF] dark:border-gray-700/60 space-y-4 shadow-2xs">
              <h3 className="text-sm font-bold text-[#0B0F0C] dark:text-white">Author Profile</h3>

              <div>
                <label className="block text-[11px] font-bold text-[#4E5851] uppercase mb-1">Select Author</label>
                <select
                  value={selectedAuthorIdx !== -1 ? selectedAuthorIdx : 'new'}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === 'new') {
                      setFormData((prev) => ({
                        ...prev,
                        author_name: '',
                        author_role: '',
                        author_image: '',
                      }));
                    } else {
                      const selected = uniqueAuthors[parseInt(val, 10)];
                      if (selected) {
                        setFormData((prev) => ({
                          ...prev,
                          author_name: selected.name,
                          author_role: selected.role,
                          author_image: selected.image || prev.author_image,
                        }));
                      }
                    }
                  }}
                  className="w-full px-3 py-2 border border-[#CFD6C8] dark:border-gray-700 rounded-xl bg-[#F4F6F1]/50 dark:bg-gray-900 text-xs text-[#0B0F0C] dark:text-white outline-none focus:border-[#1A7A4A]"
                >
                  {uniqueAuthors.map((author, index) => (
                    <option key={index} value={index}>
                      {author.name} {author.role ? `(${author.role})` : ''}
                    </option>
                  ))}
                  <option value="new">+ Custom Author...</option>
                </select>
              </div>

              <div className="flex items-center gap-3">
                {formData.author_image ? (
                  <div className="relative w-12 h-12 rounded-full overflow-hidden border border-[#E4E8DF] group shrink-0">
                    <img src={formData.author_image} alt="Author avatar" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, author_image: '' })}
                      className="absolute inset-0 bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ) : (
                  <label className="w-12 h-12 rounded-full border-2 border-dashed border-[#CFD6C8] hover:border-[#1A7A4A] flex flex-col items-center justify-center cursor-pointer transition-colors bg-[#F4F6F1] dark:bg-gray-900 shrink-0">
                    {imageUploading.author ? (
                      <Loader2 className="w-4 h-4 text-[#1A7A4A] animate-spin" />
                    ) : (
                      <User size={18} className="text-[#4E5851]" />
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, 'author')}
                      className="hidden"
                      disabled={imageUploading.author}
                    />
                  </label>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-bold text-[#0B0F0C] dark:text-gray-300">Author Photo</p>
                  <p className="text-[10px] text-[#4E5851]">Click circle to upload avatar</p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4E5851] mb-1">Author Name</label>
                <input
                  required
                  type="text"
                  value={formData.author_name}
                  onChange={(e) => setFormData({ ...formData, author_name: e.target.value })}
                  className="w-full px-3 py-2 border border-[#CFD6C8] dark:border-gray-700 rounded-xl bg-[#F4F6F1]/50 dark:bg-gray-900 text-sm text-[#0B0F0C] dark:text-white outline-none focus:border-[#1A7A4A]"
                  placeholder="Omobolaji Durojaiye"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4E5851] mb-1">Author Role</label>
                <input
                  required
                  type="text"
                  value={formData.author_role}
                  onChange={(e) => setFormData({ ...formData, author_role: e.target.value })}
                  className="w-full px-3 py-2 border border-[#CFD6C8] dark:border-gray-700 rounded-xl bg-[#F4F6F1]/50 dark:bg-gray-900 text-sm text-[#0B0F0C] dark:text-white outline-none focus:border-[#1A7A4A]"
                  placeholder="Co-Founder & CTO"
                />
              </div>
            </div>

            {/* Publishing Settings */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl border border-[#E4E8DF] dark:border-gray-700/60 space-y-4 shadow-2xs">
              <h3 className="text-sm font-bold text-[#0B0F0C] dark:text-white">Publishing</h3>

              <div>
                <label className="block text-xs font-semibold text-[#4E5851] mb-1">Estimated Read Time (mins)</label>
                <input
                  required
                  type="number"
                  min="1"
                  value={formData.read_time}
                  onChange={(e) => setFormData({ ...formData, read_time: parseInt(e.target.value, 10) || 1 })}
                  className="w-full px-3 py-2 border border-[#CFD6C8] dark:border-gray-700 rounded-xl bg-[#F4F6F1]/50 dark:bg-gray-900 text-sm text-[#0B0F0C] dark:text-white outline-none focus:border-[#1A7A4A]"
                />
              </div>

              <button
                disabled={submitLoading}
                type="submit"
                className="w-full py-3 bg-[#0B0F0C] hover:bg-[#1A7A4A] text-white rounded-full font-semibold text-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {submitLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle size={17} />}
                <span>{formData.status === 'published' ? 'Save & Publish Article' : 'Save Draft'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b pb-5 border-[#E4E8DF] dark:border-gray-800">
        <div>
          <h1 className="text-2xl font-bold text-[#0B0F0C] dark:text-white flex items-center gap-2.5 tracking-tight">
            <span className="w-9 h-9 rounded-2xl bg-[#CCF4E8] text-[#1A7A4A] flex items-center justify-center">
              <FileText size={19} weight="bold" />
            </span>
            <span>Blog Post Manager</span>
          </h1>
          <p className="text-[#4E5851] dark:text-gray-400 text-sm mt-1">
            Write, edit, and publish articles live on{' '}
            <a
              href="https://blog.usekasi.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#1A7A4A] font-semibold hover:underline inline-flex items-center gap-0.5"
            >
              blog.usekasi.com <ArrowUpRight size={13} />
            </a>
          </p>
        </div>
        <button
          type="button"
          onClick={startCreate}
          className="bg-[#0B0F0C] hover:bg-[#1A7A4A] text-white px-5 py-2.5 rounded-full text-sm font-semibold transition-all flex items-center gap-2 cursor-pointer shadow-2xs"
        >
          <Plus size={17} weight="bold" /> Write Article
        </button>
      </div>

      {error && (
        <div className="p-4 bg-[#FEF3F2] text-[#D92D20] rounded-2xl flex items-start gap-2 border border-[#D92D20]/20 text-sm">
          <AlertTriangle className="shrink-0 mt-0.5" size={18} />
          <div>
            <span className="font-bold">Error:</span> {error}
            <button
              type="button"
              onClick={fetchPosts}
              className="ml-3 text-[#1A7A4A] hover:underline inline-flex items-center gap-1 font-bold cursor-pointer"
            >
              <RefreshCw size={12} /> Retry
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-[#1A7A4A]" />
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-3xl border border-[#E4E8DF] dark:border-gray-700/60 overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F4F6F1]/70 dark:bg-gray-900/40 border-b border-[#E4E8DF] dark:border-gray-700 text-[11px] font-bold text-[#4E5851] uppercase tracking-wider">
                  <th className="p-4">Cover & Title</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Author</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E8DF] dark:divide-gray-800 text-sm">
                {posts.map((post) => (
                  <tr key={post.id} className="hover:bg-[#F4F6F1]/50 dark:hover:bg-gray-700/30 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3.5 min-w-[280px]">
                        <div className="w-16 h-11 rounded-xl bg-[#ECEFE8] dark:bg-gray-900 border border-[#E4E8DF] dark:border-gray-700 overflow-hidden shrink-0">
                          {post.featured_image ? (
                            <img src={post.featured_image} alt={post.title} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[#8A948D]">
                              <FileText size={16} />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-[#0B0F0C] dark:text-white truncate" title={post.title}>
                            {post.title}
                          </p>
                          <p className="text-xs text-[#4E5851] truncate font-mono">/article/{post.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 whitespace-nowrap">
                      <span className="px-3 py-1 text-[11px] font-semibold rounded-full bg-[#ECEFE8] text-[#0B0F0C] dark:bg-gray-700 dark:text-gray-200">
                        {post.category}
                      </span>
                    </td>
                    <td className="p-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {post.author_image ? (
                          <img src={post.author_image} alt={post.author_name} className="w-7 h-7 rounded-full object-cover" />
                        ) : (
                          <div className="w-7 h-7 rounded-full bg-[#CCF4E8] text-[#1A7A4A] flex items-center justify-center font-bold text-xs shrink-0">
                            {(post.author_name || 'K').charAt(0)}
                          </div>
                        )}
                        <div>
                          <p className="font-semibold text-xs text-[#0B0F0C] dark:text-white">{post.author_name}</p>
                          <p className="text-[10px] text-[#4E5851]">{post.author_role}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => togglePublish(post)}
                        className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase transition-all cursor-pointer ${
                          post.status === 'published'
                            ? 'bg-[#CCF4E8] text-[#0F5533] hover:brightness-95'
                            : 'bg-[#FEF6E6] text-[#B45309] hover:brightness-95'
                        }`}
                      >
                        {post.status === 'published' ? 'Live' : 'Draft'}
                      </button>
                    </td>
                    <td className="p-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1">
                        {post.status === 'published' && (
                          <a
                            href={`https://blog.usekasi.com/article/${post.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 hover:bg-[#ECEFE8] text-[#4E5851] hover:text-[#0B0F0C] rounded-lg transition-colors"
                            title="View Live Article"
                          >
                            <ArrowUpRight size={16} />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => startEdit(post)}
                          className="p-1.5 hover:bg-[#ECEFE8] dark:hover:bg-gray-700 text-[#4E5851] hover:text-[#1A7A4A] rounded-lg transition-colors cursor-pointer"
                          title="Edit Post"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => deletePost(post.id)}
                          className="p-1.5 hover:bg-[#FEF3F2] text-[#4E5851] hover:text-[#D92D20] rounded-lg transition-colors cursor-pointer"
                          title="Delete Post"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {posts.length === 0 && (
                  <tr>
                    <td colSpan="5" className="p-14 text-center text-[#4E5851]">
                      No blog posts written yet. Click <strong>Write Article</strong> to publish your first story.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBlog;
