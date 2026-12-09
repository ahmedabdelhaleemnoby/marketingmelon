'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import {
  Bold,
  Eye,
  ExternalLink,
  FileText,
  Film,
  FolderOpen,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  Plus,
  Quote,
  Trash2,
  Upload,
} from 'lucide-react';
import type { BlogPost, Locale, MediaGalleryItem } from '@/types/content';
import { slugify, uploadMediaFile, uploadMultipleMediaFiles } from './upload-utils';
import { MediaPickerModal } from './MediaPickerModal';

interface BlogEditorProps {
  locale: Locale;
  blogs: BlogPost[];
  onChange: (blogs: BlogPost[]) => void;
  onAdd: () => BlogPost;
  onDelete: (slug: string) => void;
}

export function BlogEditor({
  locale,
  blogs,
  onChange,
  onAdd,
  onDelete,
}: BlogEditorProps) {
  const ar = locale === 'ar';
  const [selectedSlug, setSelectedSlug] = useState<string>(blogs[0]?.slug || '');
  const [previewMode, setPreviewMode] = useState(false);
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [pickerMode, setPickerMode] = useState<'cover' | 'gallery' | null>(null);
  const contentRef = useRef<HTMLTextAreaElement | null>(null);

  const activePost =
    blogs.find((b) => b.slug === selectedSlug) || blogs[0] || null;

  const updatePost = (slug: string, patch: Partial<BlogPost>) => {
    onChange(blogs.map((b) => (b.slug === slug ? { ...b, ...patch } : b)));
  };

  const insertMarkdown = (before: string, after = '', placeholder = '') => {
    if (!activePost || !contentRef.current) return;
    const el = contentRef.current;
    const start = el.selectionStart ?? activePost.content.length;
    const end = el.selectionEnd ?? start;
    const selected = activePost.content.slice(start, end) || placeholder;
    const next =
      activePost.content.slice(0, start) +
      before +
      selected +
      after +
      activePost.content.slice(end);
    updatePost(activePost.slug, { content: next });
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(
        start + before.length,
        start + before.length + selected.length
      );
    }, 0);
  };

  const handleCoverUpload = async (file?: File) => {
    if (!file || !activePost) return;
    setBusy(true);
    setStatusMsg('');
    try {
      const res = await uploadMediaFile(file, 'blog-cover');
      updatePost(activePost.slug, { coverImage: res.cleanUrl });
      setStatusMsg(
        ar ? 'تم رفع صورة الغلاف. اضغط حفظ للنشر.' : 'Cover uploaded. Click Save & Publish.'
      );
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setBusy(false);
    }
  };

  const handleGalleryUpload = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0 || !activePost) return;
    const files = Array.from(fileList);
    setBusy(true);
    const { uploaded, errors } = await uploadMultipleMediaFiles(
      files,
      'blog-media',
      (done, total) => {
        setStatusMsg(
          ar ? `جارٍ رفع ${done} من ${total}...` : `Uploading ${done} of ${total}...`
        );
      }
    );
    if (uploaded.length > 0) {
      const newItems: MediaGalleryItem[] = uploaded.map((u) => ({
        title: '',
        caption: '',
        aspectRatio: '16/9',
        ...(u.isVideo ? { video: u.cleanUrl } : { image: u.cleanUrl }),
      }));
      updatePost(activePost.slug, {
        galleryItems: [...(activePost.galleryItems || []), ...newItems],
      });
    }
    setStatusMsg(
      errors.length > 0
        ? errors.join(' · ')
        : ar
        ? `تمت إضافة ${uploaded.length} ملف للمقال.`
        : `Added ${uploaded.length} media file(s) to post.`
    );
    setBusy(false);
  };

  return (
    <section className="space-y-6 max-w-6xl" dir={ar ? 'rtl' : 'ltr'}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-[#14171A]">
            {ar ? 'إدارة المدونة والمقالات' : 'Blog & Editorial Manager'}
          </h2>
          <p className="text-sm text-[#586069] mt-1">
            {ar
              ? 'اكتب مقالات باللغتين العربية والإنجليزية، أضف صوراً وفيديوهات، ثم اضغط حفظ للنشر.'
              : 'Write and publish articles in English and Arabic with rich formatting, cover art, and media galleries.'}
          </p>
        </div>
        <button
          type="button"
          className="pill-button cursor-pointer"
          onClick={() => {
            const created = onAdd();
            setSelectedSlug(created.slug);
            setPreviewMode(false);
          }}
        >
          <Plus size={17} />
          {ar ? 'مقال جديد' : 'New Blog Post'}
        </button>
      </div>

      {statusMsg && (
        <div className="p-3 rounded-2xl bg-[#EBF7F3] border border-[#1E6B27]/20 text-xs font-semibold text-[#1E6B27]">
          {statusMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Posts Sidebar List */}
        <div className="lg:col-span-4 space-y-3">
          {blogs.length === 0 ? (
            <div className="p-8 rounded-3xl bg-white border border-[#EBE8DE] text-center text-sm text-[#8C959F]">
              <FileText className="w-8 h-8 mx-auto mb-2 opacity-40" />
              {ar ? 'لا توجد مقالات بعد.' : 'No blog posts yet.'}
            </div>
          ) : (
            blogs.map((post) => {
              const isSelected = activePost?.slug === post.slug;
              return (
                <div
                  key={post.slug}
                  onClick={() => setSelectedSlug(post.slug)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all space-y-2 ${
                    isSelected
                      ? 'bg-white border-[#FF3B53] ring-2 ring-[#FF3B53]/20 shadow-sm'
                      : 'bg-white/80 border-[#EBE8DE] hover:border-[#14171A]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        post.published !== false
                          ? 'bg-[#1E6B27]/10 text-[#1E6B27]'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {post.published !== false
                        ? ar
                          ? 'منشور'
                          : 'Published'
                        : ar
                        ? 'مسودة'
                        : 'Draft'}
                    </span>
                    <span className="text-[11px] text-[#8C959F]">{post.publishedAt}</span>
                  </div>
                  <h3 className="text-sm font-bold text-[#14171A] line-clamp-2">
                    {post.title || (ar ? 'مقال بدون عنوان' : 'Untitled post')}
                  </h3>
                  <div className="text-[11px] text-[#586069] flex items-center justify-between">
                    <span>{post.category}</span>
                    <span>{post.author}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Active Post Editor */}
        <div className="lg:col-span-8">
          {activePost ? (
            <div className="editor-project">
              <div className="editor-project-heading">
                <div>
                  <span className="eyebrow">
                    {activePost.category || (ar ? 'مقال' : 'Article')} ·{' '}
                    {activePost.publishedAt}
                  </span>
                  <h3>{activePost.title || (ar ? 'مقال جديد' : 'New Post')}</h3>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewMode((p) => !p)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold border flex items-center gap-1.5 ${
                      previewMode
                        ? 'bg-[#14171A] text-white border-[#14171A]'
                        : 'bg-white text-[#14171A] border-[#D4D9CD]'
                    }`}
                  >
                    <Eye size={14} />
                    <span>{previewMode ? (ar ? 'تعديل' : 'Edit') : ar ? 'معاينة' : 'Preview'}</span>
                  </button>
                  {activePost.published !== false && (
                    <Link
                      href={`/${locale}/blog/${activePost.slug}`}
                      target="_blank"
                      className="round-button"
                      title={ar ? 'عرض المقال' : 'View live post'}
                    >
                      <ExternalLink size={16} />
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (
                        confirm(
                          ar
                            ? `هل تريد حذف المقال "${activePost.title}"؟`
                            : `Delete post "${activePost.title}"?`
                        )
                      ) {
                        onDelete(activePost.slug);
                        setSelectedSlug('');
                      }
                    }}
                    className="round-button text-rose-600 hover:bg-rose-50"
                    title={ar ? 'حذف المقال' : 'Delete post'}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <label className="flex items-center gap-3 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={activePost.published !== false}
                  onChange={(e) =>
                    updatePost(activePost.slug, { published: e.target.checked })
                  }
                />
                {ar ? 'منشور على الموقع' : 'Published on website'}
              </label>

              <div className="editor-columns">
                <label className="editor-field">
                  <span>{ar ? 'عنوان المقال' : 'Post Title'}</span>
                  <input
                    value={activePost.title}
                    onChange={(e) =>
                      updatePost(activePost.slug, { title: e.target.value })
                    }
                  />
                </label>

                <div className="editor-field">
                  <span>{ar ? 'الرابط المختصر (Slug بالإنجليزية)' : 'URL Slug (lowercase a-z, 0-9, -)'}</span>
                  <div className="flex gap-2">
                    <input
                      value={activePost.slug}
                      onChange={(e) => {
                        const clean = e.target.value
                          .toLowerCase()
                          .replace(/[^a-z0-9-]/g, '-');
                        updatePost(activePost.slug, { slug: clean });
                        setSelectedSlug(clean);
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const nextSlug = slugify(activePost.title, 'post');
                        updatePost(activePost.slug, { slug: nextSlug });
                        setSelectedSlug(nextSlug);
                      }}
                      className="px-3 py-2 rounded-lg border border-[#D4D9CD] bg-[#FAF9F5] text-xs font-bold shrink-0"
                    >
                      {ar ? 'توليد' : 'Auto'}
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <label className="editor-field">
                  <span>{ar ? 'التصنيف' : 'Category'}</span>
                  <input
                    value={activePost.category}
                    onChange={(e) =>
                      updatePost(activePost.slug, { category: e.target.value })
                    }
                  />
                </label>
                <label className="editor-field">
                  <span>{ar ? 'الكاتب' : 'Author'}</span>
                  <input
                    value={activePost.author}
                    onChange={(e) =>
                      updatePost(activePost.slug, { author: e.target.value })
                    }
                  />
                </label>
                <label className="editor-field">
                  <span>{ar ? 'تاريخ النشر' : 'Publish Date'}</span>
                  <input
                    type="date"
                    value={activePost.publishedAt}
                    onChange={(e) =>
                      updatePost(activePost.slug, { publishedAt: e.target.value })
                    }
                  />
                </label>
                <label className="editor-field">
                  <span>{ar ? 'وقت القراءة' : 'Read Time'}</span>
                  <input
                    value={activePost.readTime || ''}
                    placeholder={ar ? '٤ دقائق قراءة' : '4 min read'}
                    onChange={(e) =>
                      updatePost(activePost.slug, { readTime: e.target.value })
                    }
                  />
                </label>
              </div>

              {/* Cover Image */}
              <div className="editor-media">
                <label className="editor-field">
                  <span>{ar ? 'صورة غلاف المقال' : 'Cover Image'}</span>
                  <input
                    value={activePost.coverImage || ''}
                    placeholder="/uploads/..."
                    onChange={(e) =>
                      updatePost(activePost.slug, {
                        coverImage: e.target.value || undefined,
                      })
                    }
                  />
                </label>
                <div className="flex flex-wrap items-center gap-3 mt-2">
                  <label className="editor-upload">
                    <Upload size={15} />
                    <span>
                      {busy
                        ? ar
                          ? 'جارٍ الرفع...'
                          : 'Uploading...'
                        : ar
                        ? 'رفع صورة الغلاف'
                        : 'Upload Cover'}
                    </span>
                    <input
                      type="file"
                      disabled={busy}
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      className="sr-only"
                      onChange={(e) => {
                        void handleCoverUpload(e.target.files?.[0]);
                        e.target.value = '';
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setPickerMode('cover')}
                    className="editor-upload bg-[#FAF9F5]"
                  >
                    <FolderOpen size={15} />
                    <span>{ar ? 'من المكتبة' : 'Media Library'}</span>
                  </button>
                  {activePost.coverImage && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={activePost.coverImage}
                      alt={activePost.title}
                      className="h-14 w-24 object-cover rounded-lg border border-[#EBE8DE]"
                    />
                  )}
                </div>
              </div>

              <label className="editor-field">
                <span>{ar ? 'ملخص المقال (يظهر في قائمة المدونة)' : 'Excerpt / Summary'}</span>
                <textarea
                  rows={2}
                  value={activePost.excerpt}
                  onChange={(e) =>
                    updatePost(activePost.slug, { excerpt: e.target.value })
                  }
                />
              </label>

              {/* Content Editor with Formatting Toolbar */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[13px] font-semibold">
                    {ar ? 'محتوى المقال' : 'Article Body'}
                  </span>
                  {!previewMode && (
                    <div className="flex flex-wrap items-center gap-1 bg-[#FAF9F5] border border-[#EBE8DE] rounded-xl p-1">
                      <button
                        type="button"
                        onClick={() => insertMarkdown('\n## ', '\n', ar ? 'عنوان رئيسي' : 'Heading')}
                        className="p-1.5 rounded-lg hover:bg-white text-xs font-bold"
                        title="H2"
                      >
                        <Heading2 size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => insertMarkdown('\n### ', '\n', ar ? 'عنوان فرعي' : 'Subheading')}
                        className="p-1.5 rounded-lg hover:bg-white text-xs font-bold"
                        title="H3"
                      >
                        <Heading3 size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => insertMarkdown('**', '**', ar ? 'نص عريض' : 'bold')}
                        className="p-1.5 rounded-lg hover:bg-white"
                        title="Bold"
                      >
                        <Bold size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => insertMarkdown('*', '*', ar ? 'نص مائل' : 'italic')}
                        className="p-1.5 rounded-lg hover:bg-white"
                        title="Italic"
                      >
                        <Italic size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => insertMarkdown('\n- ', '', ar ? 'نقطة في القائمة' : 'List item')}
                        className="p-1.5 rounded-lg hover:bg-white"
                        title="Bullet List"
                      >
                        <List size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => insertMarkdown('\n> ', '\n', ar ? 'اقتباس ملهم' : 'Quote')}
                        className="p-1.5 rounded-lg hover:bg-white"
                        title="Quote"
                      >
                        <Quote size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => insertMarkdown('[', '](https://)', ar ? 'نص الرابط' : 'link text')}
                        className="p-1.5 rounded-lg hover:bg-white"
                        title="Link"
                      >
                        <Link2 size={15} />
                      </button>
                    </div>
                  )}
                </div>

                {previewMode ? (
                  <div className="p-6 rounded-2xl bg-[#FAF9F5] border border-[#EBE8DE] space-y-3 min-h-[260px]">
                    {activePost.content.split('\n\n').map((block, i) => {
                      const trimmed = block.trim();
                      if (!trimmed) return null;
                      if (trimmed.startsWith('## ')) {
                        return (
                          <h2 key={i} className="text-xl font-bold text-[#14171A] pt-2">
                            {trimmed.slice(3)}
                          </h2>
                        );
                      }
                      if (trimmed.startsWith('### ')) {
                        return (
                          <h3 key={i} className="text-lg font-bold text-[#1E6B27] pt-1">
                            {trimmed.slice(4)}
                          </h3>
                        );
                      }
                      if (trimmed.startsWith('> ')) {
                        return (
                          <blockquote
                            key={i}
                            className="border-s-4 border-[#FF3B53] ps-4 italic text-[#4f564d]"
                          >
                            {trimmed.slice(2)}
                          </blockquote>
                        );
                      }
                      if (trimmed.startsWith('- ')) {
                        return (
                          <ul key={i} className="list-disc ps-6 space-y-1 text-sm text-[#4f564d]">
                            {trimmed.split('\n').map((line, j) => (
                              <li key={j}>{line.replace(/^- /, '')}</li>
                            ))}
                          </ul>
                        );
                      }
                      return (
                        <p key={i} className="text-sm leading-relaxed text-[#4f564d]">
                          {trimmed}
                        </p>
                      );
                    })}
                  </div>
                ) : (
                  <label className="editor-field">
                    <textarea
                      ref={contentRef}
                      rows={12}
                      value={activePost.content}
                      onChange={(e) =>
                        updatePost(activePost.slug, { content: e.target.value })
                      }
                    />
                  </label>
                )}
              </div>

              <label className="editor-field">
                <span>{ar ? 'الوسوم (افصل بينها بفاصلة)' : 'Tags (comma separated)'}</span>
                <input
                  value={activePost.tags.join(', ')}
                  onChange={(e) =>
                    updatePost(activePost.slug, {
                      tags: e.target.value
                        .split(',')
                        .map((t) => t.trim())
                        .filter(Boolean),
                    })
                  }
                />
              </label>

              {/* Optional Article Media Gallery */}
              <div className="p-4 rounded-2xl bg-[#FAF9F5] border border-[#EBE8DE] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-bold text-[#14171A]">
                      {ar
                        ? `صور وفيديوهات إضافية للمقال (${(activePost.galleryItems || []).length})`
                        : `Additional Post Images & Videos (${(activePost.galleryItems || []).length})`}
                    </h4>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#14171A] text-white text-xs font-bold cursor-pointer hover:bg-[#FF3B53]">
                      <Upload size={14} />
                      <span>{ar ? 'رفع صور / فيديو' : 'Upload Media'}</span>
                      <input
                        type="file"
                        multiple
                        disabled={busy}
                        accept="image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm"
                        className="sr-only"
                        onChange={(e) => {
                          void handleGalleryUpload(e.target.files);
                          e.target.value = '';
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => setPickerMode('gallery')}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-[#D4D9CD] text-xs font-bold"
                    >
                      <FolderOpen size={14} />
                      <span>{ar ? 'المكتبة' : 'Library'}</span>
                    </button>
                  </div>
                </div>

                {(activePost.galleryItems || []).length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {(activePost.galleryItems || []).map((item, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-xl bg-white border border-[#EBE8DE] space-y-2"
                      >
                        <div className="h-24 rounded-lg bg-[#FAF8EF] flex items-center justify-center overflow-hidden">
                          {item.video ? (
                            <div className="flex flex-col items-center text-[#FF3B53]">
                              <Film size={24} />
                              <span className="text-[10px] font-bold">VIDEO</span>
                            </div>
                          ) : item.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.image}
                              alt={item.title || 'Media'}
                              className="h-full w-full object-cover"
                            />
                          ) : null}
                        </div>
                        <input
                          type="text"
                          value={item.caption}
                          placeholder={ar ? 'وصف (اختياري)' : 'Caption (optional)'}
                          onChange={(e) => {
                            const next = (activePost.galleryItems || []).map((g, j) =>
                              j === idx ? { ...g, caption: e.target.value } : g
                            );
                            updatePost(activePost.slug, { galleryItems: next });
                          }}
                          className="w-full px-2 py-1 rounded border border-[#EBE8DE] text-[11px]"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updatePost(activePost.slug, {
                              galleryItems: (activePost.galleryItems || []).filter(
                                (_, j) => j !== idx
                              ),
                            })
                          }
                          className="w-full py-1 rounded text-[11px] font-bold text-rose-600 hover:bg-rose-50"
                        >
                          {ar ? 'إزالة' : 'Remove'}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="p-12 rounded-3xl bg-white border border-[#EBE8DE] text-center text-sm text-[#586069]">
              {ar ? 'اختر مقالاً للتعديل أو أنشئ مقالاً جديداً.' : 'Select a post to edit or create a new one.'}
            </div>
          )}
        </div>
      </div>

      <MediaPickerModal
        open={Boolean(pickerMode)}
        locale={locale}
        accept={pickerMode === 'cover' ? 'image' : 'all'}
        multiple={pickerMode === 'gallery'}
        onClose={() => setPickerMode(null)}
        onSelect={(urls) => {
          if (!activePost || !pickerMode) return;
          if (pickerMode === 'cover') {
            updatePost(activePost.slug, { coverImage: urls[0] });
          } else {
            const newItems: MediaGalleryItem[] = urls.map((url) => ({
              title: '',
              caption: '',
              aspectRatio: '16/9',
              ...(url.match(/\.(mp4|webm)$/i) ? { video: url } : { image: url }),
            }));
            updatePost(activePost.slug, {
              galleryItems: [...(activePost.galleryItems || []), ...newItems],
            });
          }
        }}
      />
    </section>
  );
}
