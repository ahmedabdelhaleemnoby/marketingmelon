'use client';
import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  Film,
  FolderOpen,
  Link2,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  ClientItem,
  Discipline,
  Locale,
  MediaGalleryItem,
  ProjectItem,
} from '@/types/content';
import { disciplines } from '@/lib/portfolio';
import { uploadMediaFile, uploadMultipleMediaFiles } from './upload-utils';
import { MediaPickerModal } from './MediaPickerModal';

type MediaPatch = Pick<
  Partial<ProjectItem>,
  'image' | 'video' | 'clientLogo' | 'disciplines' | 'published' | 'slug' | 'galleryItems'
>;

type Props = {
  locale: Locale;
  projects: ProjectItem[];
  clients?: ClientItem[];
  onChange: (projects: ProjectItem[]) => void;
  onMedia: (slug: string, patch: MediaPatch) => void;
  onAdd: (slug: string) => void;
  onDelete: (slug: string) => void;
  onMove: (slug: string, direction: number) => void;
};

function Field({
  label,
  value,
  onChange,
  multiline = false,
  list,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
  list?: string;
}) {
  return (
    <label className="editor-field">
      <span>{label}</span>
      {multiline ? (
        <textarea rows={3} value={value} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input list={list} value={value} onChange={(e) => onChange(e.target.value)} />
      )}
    </label>
  );
}

function MediaField({
  label,
  value,
  kind,
  onChange,
  onOpenLibrary,
}: {
  label: string;
  value?: string;
  kind: 'image' | 'video';
  onChange: (value: string) => void;
  onOpenLibrary: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function upload(file?: File) {
    if (!file) return;
    setBusy(true);
    setMessage('');
    try {
      const res = await uploadMediaFile(file, 'project');
      onChange(res.cleanUrl);
      setMessage('Uploaded. Save changes to publish. / تم الرفع، احفظ التغييرات للنشر.');
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Upload failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="editor-media">
      <Field label={label} value={value || ''} onChange={onChange} />
      <div className="flex flex-wrap items-center gap-3">
        <label className="editor-upload">
          <Upload size={15} />
          <span>{busy ? 'Uploading… / جارٍ الرفع' : 'Upload / رفع ملف'}</span>
          <input
            type="file"
            disabled={busy}
            accept={
              kind === 'video'
                ? 'video/mp4,video/webm'
                : 'image/png,image/jpeg,image/webp,image/gif'
            }
            className="sr-only"
            onChange={(e) => {
              void upload(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </label>
        <button
          type="button"
          onClick={onOpenLibrary}
          className="editor-upload bg-[#FAF9F5]"
        >
          <FolderOpen size={15} />
          <span>Library / المكتبة</span>
        </button>
        <span className="text-xs text-[#586069]">
          {kind === 'video'
            ? 'MP4 / WebM · 150 MB max · YouTube / Vimeo URL'
            : 'PNG / JPG / WebP / GIF · 15 MB max'}
        </span>
      </div>
      {message && (
        <p role="status" className="text-xs text-[#245f36] mt-2">
          {message}
        </p>
      )}
    </div>
  );
}

export function ProjectEditor({
  locale,
  projects,
  clients = [],
  onChange,
  onMedia,
  onAdd,
  onDelete,
  onMove,
}: Props) {
  const ar = locale === 'ar';
  const ordered = projects.toSorted(
    (a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999)
  );

  const [bulkBusySlug, setBulkBusySlug] = useState<string | null>(null);
  const [bulkStatus, setBulkStatus] = useState<Record<string, string>>({});
  const [videoUrlInputs, setVideoUrlInputs] = useState<Record<string, string>>({});
  const [pickerTarget, setPickerTarget] = useState<{
    slug: string;
    mode: 'image' | 'video' | 'clientLogo' | 'gallery';
  } | null>(null);

  function update(slug: string, patch: Partial<ProjectItem>) {
    onChange(projects.map((p) => (p.slug === slug ? { ...p, ...patch } : p)));
  }

  async function handleBulkUpload(project: ProjectItem, fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    setBulkBusySlug(project.slug);
    setBulkStatus((prev) => ({
      ...prev,
      [project.slug]: ar
        ? `جارٍ رفع 0 من ${files.length}...`
        : `Uploading 0 of ${files.length}...`,
    }));

    const { uploaded, errors } = await uploadMultipleMediaFiles(
      files,
      'project-gallery',
      (done, total) => {
        setBulkStatus((prev) => ({
          ...prev,
          [project.slug]: ar
            ? `جارٍ رفع ${done} من ${total}...`
            : `Uploading ${done} of ${total}...`,
        }));
      }
    );

    if (uploaded.length > 0) {
      const added: MediaGalleryItem[] = uploaded.map((u) => ({
        title: '',
        caption: '',
        aspectRatio: '16/9',
        ...(u.isVideo ? { video: u.cleanUrl } : { image: u.cleanUrl }),
      }));
      onMedia(project.slug, {
        galleryItems: [...(project.galleryItems || []), ...added],
      });
    }

    setBulkStatus((prev) => ({
      ...prev,
      [project.slug]:
        errors.length > 0
          ? errors.join(' · ')
          : ar
          ? `تمت إضافة ${uploaded.length} ملف بنجاح. اضغط «Save & Publish» للحفظ.`
          : `Added ${uploaded.length} file(s). Click Save & Publish to go live.`,
    }));
    setBulkBusySlug(null);
  }

  function addVideoUrl(project: ProjectItem) {
    const raw = (videoUrlInputs[project.slug] || '').trim();
    if (!raw) return;
    const next: MediaGalleryItem[] = [
      ...(project.galleryItems || []),
      { title: '', caption: '', aspectRatio: '16/9', video: raw },
    ];
    onMedia(project.slug, { galleryItems: next });
    setVideoUrlInputs((prev) => ({ ...prev, [project.slug]: '' }));
  }

  function moveGalleryItem(project: ProjectItem, idx: number, delta: number) {
    const items = [...(project.galleryItems || [])];
    const nextIdx = idx + delta;
    if (nextIdx < 0 || nextIdx >= items.length) return;
    [items[idx], items[nextIdx]] = [items[nextIdx], items[idx]];
    onMedia(project.slug, { galleryItems: items });
  }

  return (
    <section className="space-y-6 max-w-5xl" dir={ar ? 'rtl' : 'ltr'}>
      <datalist id="cms-clients-datalist">
        {clients.map((c) => (
          <option key={c.id} value={c.name} />
        ))}
      </datalist>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">
            {ar ? 'إدارة المشاريع والأعمال' : 'Projects & Case Studies'}
          </h2>
          <p className="text-sm text-[#586069] mt-2">
            {ar
              ? 'أضف المشاريع وارفع لكل مشروع أي عدد من الصور والفيديوهات براحتك، ثم احفظ التغييرات.'
              : 'Add projects and upload as many images and videos as you want per project, then save changes.'}
          </p>
        </div>
        <button
          type="button"
          className="pill-button cursor-pointer"
          onClick={() => onAdd(`project-${Date.now()}`)}
        >
          <Plus size={17} />
          {ar ? 'مشروع جديد' : 'Add project'}
        </button>
      </div>

      <details className="editor-guide">
        <summary>
          {ar ? 'دليل سريع: كيف تضيف أعمالك؟' : 'Quick guide: how to publish your work'}
        </summary>
        <ol>
          <li>
            {ar
              ? 'أضف مشروعاً، واكتب اسم العميل والعنوان والوصف باللغتين.'
              : 'Add a project. Enter the client, title, and story in both languages.'}
          </li>
          <li>
            {ar
              ? 'ارفع صورة الغلاف والفيديو الرئيسي، أو أضف أي عدد من الصور والفيديوهات في معرض المشروع.'
              : 'Upload the cover image and main video, plus as many gallery images & videos as you like.'}
          </li>
          <li>
            {ar
              ? 'اختر التخصصات المناسبة، ثم استخدم الأسهم لترتيب الأعمال.'
              : 'Choose the relevant disciplines and use the arrows to arrange projects.'}
          </li>
          <li>
            {ar
              ? 'فعّل «منشور» ثم اضغط «Save & Publish».'
              : 'Enable Published, then click Save & Publish.'}
          </li>
        </ol>
      </details>

      {ordered.map((project, index) => (
        <article key={project.slug} className="editor-project">
          <div className="editor-project-heading">
            <div>
              <span className="eyebrow">
                {String(index + 1).padStart(2, '0')} / {project.client} ·{' '}
                {(project.galleryItems || []).length}{' '}
                {ar ? 'وسائط بالمعرض' : 'gallery items'}
              </span>
              <h3>{project.title || (ar ? 'مشروع جديد' : 'New project')}</h3>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="round-button"
                disabled={index === 0}
                onClick={() => onMove(project.slug, -1)}
                aria-label={`${ar ? 'نقل لأعلى' : 'Move up'}: ${project.client}`}
              >
                <ArrowUp size={17} />
              </button>
              <button
                type="button"
                className="round-button"
                disabled={index === ordered.length - 1}
                onClick={() => onMove(project.slug, 1)}
                aria-label={`${ar ? 'نقل لأسفل' : 'Move down'}: ${project.client}`}
              >
                <ArrowDown size={17} />
              </button>
              {project.published !== false && (
                <Link
                  className="round-button"
                  href={`/${locale}/work/${project.slug}`}
                  target="_blank"
                  aria-label={ar ? 'عرض المشروع' : 'View project'}
                >
                  <ExternalLink size={17} />
                </Link>
              )}
              <button
                type="button"
                onClick={() => {
                  if (
                    confirm(
                      ar
                        ? `هل تريد حذف المشروع "${project.title || project.slug}"؟`
                        : `Delete project "${project.title || project.slug}"?`
                    )
                  ) {
                    onDelete(project.slug);
                  }
                }}
                className="round-button text-rose-600 hover:bg-rose-50"
                title={ar ? 'حذف المشروع' : 'Delete project'}
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>

          <label className="flex items-center gap-3 text-sm font-semibold">
            <input
              type="checkbox"
              checked={project.published !== false}
              onChange={(e) => onMedia(project.slug, { published: e.target.checked })}
            />
            {ar ? 'منشور على الموقع' : 'Published on website'}
          </label>

          <div className="editor-columns">
            <Field
              label={ar ? 'اسم العميل' : 'Client name'}
              value={project.client}
              list="cms-clients-datalist"
              onChange={(client) => update(project.slug, { client })}
            />
            <Field
              label={ar ? 'عنوان المشروع' : 'Project title'}
              value={project.title}
              onChange={(title) => update(project.slug, { title })}
            />
          </div>

          <Field
            label={ar ? 'ملخص المشروع' : 'Project summary'}
            value={project.summary}
            onChange={(summary) => update(project.slug, { summary })}
            multiline
          />
          <Field
            label={ar ? 'قصة المشروع' : 'Project story'}
            value={project.fullStory}
            onChange={(fullStory) => update(project.slug, { fullStory })}
            multiline
          />

          <fieldset className="editor-disciplines">
            <legend>{ar ? 'التخصصات' : 'Disciplines'}</legend>
            {disciplines.map((d) => (
              <label key={d.key}>
                <input
                  type="checkbox"
                  checked={project.disciplines?.includes(d.key) ?? false}
                  onChange={(e) => {
                    const current = project.disciplines || [];
                    const next: Discipline[] = e.target.checked
                      ? [...current, d.key]
                      : current.filter((x) => x !== d.key);
                    onMedia(project.slug, { disciplines: next });
                  }}
                />
                {d[locale]}
              </label>
            ))}
          </fieldset>

          <MediaField
            label={ar ? 'صورة الغلاف أو البوستر' : 'Cover image / video poster'}
            value={project.image}
            kind="image"
            onChange={(image) => onMedia(project.slug, { image })}
            onOpenLibrary={() =>
              setPickerTarget({ slug: project.slug, mode: 'image' })
            }
          />
          <MediaField
            label={ar ? 'الفيديو الرئيسي (اختياري)' : 'Main video (optional)'}
            value={project.video}
            kind="video"
            onChange={(video) => onMedia(project.slug, { video })}
            onOpenLibrary={() =>
              setPickerTarget({ slug: project.slug, mode: 'video' })
            }
          />
          <MediaField
            label={ar ? 'شعار العميل (اختياري)' : 'Client logo (optional)'}
            value={project.clientLogo}
            kind="image"
            onChange={(clientLogo) => onMedia(project.slug, { clientLogo })}
            onOpenLibrary={() =>
              setPickerTarget({ slug: project.slug, mode: 'clientLogo' })
            }
          />

          {/* Prominent Unlimited Images & Videos Gallery Section */}
          <div className="p-5 rounded-2xl bg-[#FAF9F5] border border-[#EBE8DE] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h4 className="text-sm font-black text-[#14171A]">
                  {ar
                    ? `معرض صور وفيديوهات المشروع (${(project.galleryItems || []).length})`
                    : `Project Gallery — Images & Videos (${(project.galleryItems || []).length})`}
                </h4>
                <p className="text-xs text-[#586069]">
                  {ar
                    ? 'ارفع أي عدد من الصور والفيديوهات دفعة واحدة، أو أضف روابط يوتيوب / فيميو.'
                    : 'Upload as many images and videos as you want at once, or add YouTube / Vimeo links.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FF3B53] text-white text-xs font-bold hover:bg-[#E0263E] cursor-pointer transition-colors">
                  <Upload size={15} />
                  <span>
                    {bulkBusySlug === project.slug
                      ? ar
                        ? 'جارٍ الرفع...'
                        : 'Uploading...'
                      : ar
                      ? 'رفع صور وفيديوهات (متعدد)'
                      : 'Upload Images & Videos'}
                  </span>
                  <input
                    type="file"
                    multiple
                    disabled={bulkBusySlug === project.slug}
                    accept="image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm"
                    className="sr-only"
                    onChange={(e) => {
                      void handleBulkUpload(project, e.target.files);
                      e.target.value = '';
                    }}
                  />
                </label>

                <button
                  type="button"
                  onClick={() =>
                    setPickerTarget({ slug: project.slug, mode: 'gallery' })
                  }
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-[#D4D9CD] text-xs font-bold text-[#14171A] hover:bg-[#eef2e8]"
                >
                  <FolderOpen size={15} />
                  <span>{ar ? 'من المكتبة' : 'Media Library'}</span>
                </button>
              </div>
            </div>

            {bulkStatus[project.slug] && (
              <p role="status" className="text-xs font-semibold text-[#1E6B27]">
                {bulkStatus[project.slug]}
              </p>
            )}

            {/* Quick Add Video URL */}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Link2
                  size={14}
                  className="absolute top-1/2 -translate-y-1/2 start-3 text-[#8C959F]"
                />
                <input
                  type="text"
                  value={videoUrlInputs[project.slug] || ''}
                  onChange={(e) =>
                    setVideoUrlInputs((prev) => ({
                      ...prev,
                      [project.slug]: e.target.value,
                    }))
                  }
                  placeholder={
                    ar
                      ? 'أو أضف رابط فيديو (YouTube / Vimeo / MP4)...'
                      : 'Or paste a video URL (YouTube / Vimeo / MP4)...'
                  }
                  className="w-full ps-9 pe-3 py-2 rounded-xl border border-[#D4D9CD] bg-white text-xs"
                />
              </div>
              <button
                type="button"
                onClick={() => addVideoUrl(project)}
                className="px-4 py-2 rounded-xl bg-[#14171A] text-white text-xs font-bold hover:bg-[#245f36]"
              >
                {ar ? 'إضافة فيديو' : 'Add Video'}
              </button>
            </div>

            {(project.galleryItems || []).length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                {(project.galleryItems || []).map((item, i) => {
                  const changeItem = (patch: Partial<typeof item>) => {
                    const next = (project.galleryItems || []).map((g, j) =>
                      i === j ? { ...g, ...patch } : g
                    );
                    update(project.slug, { galleryItems: next });
                  };
                  return (
                    <div
                      key={i}
                      className="p-3.5 rounded-2xl bg-white border border-[#EBE8DE] space-y-2.5"
                    >
                      <div className="relative h-36 rounded-xl bg-[#FAF8EF] overflow-hidden flex items-center justify-center">
                        {item.video ? (
                          item.video.startsWith('/uploads/') ||
                          item.video.startsWith('/videos/') ? (
                            <video
                              src={item.video}
                              poster={item.image}
                              controls
                              preload="metadata"
                              className="h-full w-full object-contain bg-black"
                            />
                          ) : (
                            <div className="flex flex-col items-center gap-1 text-[#FF3B53] p-4 text-center">
                              <Film size={28} />
                              <span className="text-[11px] font-bold break-all line-clamp-2">
                                {item.video}
                              </span>
                            </div>
                          )
                        ) : item.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.image}
                            alt={item.title || project.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="text-xs text-[#8C959F]">No media</span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={item.title}
                          placeholder={ar ? 'عنوان (اختياري)' : 'Title (optional)'}
                          onChange={(e) => changeItem({ title: e.target.value })}
                          className="px-2.5 py-1.5 rounded-lg border border-[#EBE8DE] text-xs"
                        />
                        <input
                          type="text"
                          value={item.caption}
                          placeholder={ar ? 'وصف (اختياري)' : 'Caption (optional)'}
                          onChange={(e) => changeItem({ caption: e.target.value })}
                          className="px-2.5 py-1.5 rounded-lg border border-[#EBE8DE] text-xs"
                        />
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#EBE8DE]">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={i === 0}
                            onClick={() => moveGalleryItem(project, i, -1)}
                            className="p-1.5 rounded-lg border border-[#EBE8DE] disabled:opacity-30"
                            title={ar ? 'نقل لأعلى' : 'Move up'}
                          >
                            <ArrowUp size={13} />
                          </button>
                          <button
                            type="button"
                            disabled={i === (project.galleryItems || []).length - 1}
                            onClick={() => moveGalleryItem(project, i, 1)}
                            className="p-1.5 rounded-lg border border-[#EBE8DE] disabled:opacity-30"
                            title={ar ? 'نقل لأسفل' : 'Move down'}
                          >
                            <ArrowDown size={13} />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            onMedia(project.slug, {
                              galleryItems: (project.galleryItems || []).filter(
                                (_, j) => j !== i
                              ),
                            })
                          }
                          className="text-xs font-bold text-rose-600 hover:underline flex items-center gap-1"
                        >
                          <Trash2 size={13} />
                          <span>{ar ? 'إزالة' : 'Remove'}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              className="text-link"
              onClick={() =>
                onMedia(project.slug, {
                  galleryItems: [
                    ...(project.galleryItems || []),
                    { title: '', caption: '', aspectRatio: '16/9' },
                  ],
                })
              }
            >
              <Plus size={16} />
              {ar ? 'إضافة عنصر فارغ يدوياً' : 'Add empty gallery slot'}
            </button>
          </div>

          <details className="editor-guide">
            <summary>
              {ar ? 'السنة ونطاق العمل' : 'Year & deliverables scope'}
            </summary>
            <Field
              label={ar ? 'السنة' : 'Year'}
              value={project.year}
              onChange={(year) => update(project.slug, { year })}
            />
            <Field
              label={
                ar ? 'ما قدمناه (عنصر في كل سطر)' : 'What we did (one item per line)'
              }
              value={project.verifiedScope.join('\n')}
              onChange={(text) =>
                update(project.slug, { verifiedScope: text.split('\n') })
              }
              multiline
            />
          </details>
        </article>
      ))}

      <MediaPickerModal
        open={Boolean(pickerTarget)}
        locale={locale}
        accept={
          pickerTarget?.mode === 'video'
            ? 'video'
            : pickerTarget?.mode === 'gallery'
            ? 'all'
            : 'image'
        }
        multiple={pickerTarget?.mode === 'gallery'}
        onClose={() => setPickerTarget(null)}
        onSelect={(urls) => {
          if (!pickerTarget) return;
          const target = projects.find((p) => p.slug === pickerTarget.slug);
          if (!target) return;
          if (pickerTarget.mode === 'image') {
            onMedia(target.slug, { image: urls[0] });
          } else if (pickerTarget.mode === 'video') {
            onMedia(target.slug, { video: urls[0] });
          } else if (pickerTarget.mode === 'clientLogo') {
            onMedia(target.slug, { clientLogo: urls[0] });
          } else {
            const added: MediaGalleryItem[] = urls.map((url) => ({
              title: '',
              caption: '',
              aspectRatio: '16/9',
              ...(url.match(/\.(mp4|webm)$/i) ? { video: url } : { image: url }),
            }));
            onMedia(target.slug, {
              galleryItems: [...(target.galleryItems || []), ...added],
            });
          }
        }}
      />
    </section>
  );
}
