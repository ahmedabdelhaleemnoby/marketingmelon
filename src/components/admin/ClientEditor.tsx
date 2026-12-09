'use client';

import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowLeft,
  ArrowRight,
  FolderOpen,
  Image as ImageIcon,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import type { ClientImageItem, ClientItem, Locale } from '@/types/content';
import { uploadMediaFile, uploadMultipleMediaFiles } from './upload-utils';
import { MediaPickerModal } from './MediaPickerModal';

type SharedClientPatch = Pick<
  Partial<ClientItem>,
  'logo' | 'website' | 'published' | 'sortOrder'
>;

interface ClientEditorProps {
  locale: Locale;
  clients: ClientItem[];
  onChange: (clients: ClientItem[]) => void;
  onSharedChange: (id: string, patch: SharedClientPatch) => void;
  onImagesChange: (id: string, images: ClientImageItem[]) => void;
  onAdd: (id: string) => void;
  onDelete: (id: string) => void;
  onMove: (id: string, direction: number) => void;
}

export function ClientEditor({
  locale,
  clients,
  onChange,
  onSharedChange,
  onImagesChange,
  onAdd,
  onDelete,
  onMove,
}: ClientEditorProps) {
  const ar = locale === 'ar';
  const ordered = clients.toSorted(
    (a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999)
  );

  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<string>('');
  const [pickerTarget, setPickerTarget] = useState<{
    clientId: string;
    mode: 'logo' | 'gallery';
  } | null>(null);
  const [urlInputs, setUrlInputs] = useState<Record<string, string>>({});

  const updateClient = (id: string, patch: Partial<ClientItem>) => {
    onChange(clients.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  };

  const handleLogoUpload = async (clientId: string, file?: File) => {
    if (!file) return;
    setUploadingId(`${clientId}-logo`);
    setUploadProgress('');
    try {
      const res = await uploadMediaFile(file, 'client-logo');
      onSharedChange(clientId, { logo: res.cleanUrl });
    } catch (err) {
      setUploadProgress(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploadingId(null);
    }
  };

  const handleBulkImagesUpload = async (
    client: ClientItem,
    fileList: FileList | null
  ) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    setUploadingId(client.id);
    setUploadProgress(
      ar ? `جارٍ رفع 0 من ${files.length}...` : `Uploading 0 of ${files.length}...`
    );

    const { uploaded, errors } = await uploadMultipleMediaFiles(
      files,
      'client-gallery',
      (done, total) => {
        setUploadProgress(
          ar ? `جارٍ رفع ${done} من ${total}...` : `Uploading ${done} of ${total}...`
        );
      }
    );

    if (uploaded.length > 0) {
      const nextImages = [
        ...client.images,
        ...uploaded.map((u) => ({ url: u.cleanUrl, caption: '' })),
      ];
      onImagesChange(client.id, nextImages);
    }

    if (errors.length > 0) {
      setUploadProgress(errors.join(' · '));
    } else {
      setUploadProgress(
        ar
          ? `تم رفع ${uploaded.length} صورة. اضغط «Save & Publish» للحفظ.`
          : `Uploaded ${uploaded.length} image(s). Click Save & Publish to go live.`
      );
    }
    setUploadingId(null);
  };

  const moveImage = (client: ClientItem, index: number, delta: number) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= client.images.length) return;
    const copy = [...client.images];
    [copy[index], copy[nextIdx]] = [copy[nextIdx], copy[index]];
    onImagesChange(client.id, copy);
  };

  const addImageUrl = (client: ClientItem) => {
    const raw = (urlInputs[client.id] || '').trim();
    if (!raw) return;
    onImagesChange(client.id, [...client.images, { url: raw, caption: '' }]);
    setUrlInputs((prev) => ({ ...prev, [client.id]: '' }));
  };

  return (
    <section className="space-y-6 max-w-5xl" dir={ar ? 'rtl' : 'ltr'}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-[#14171A]">
            {ar ? 'إدارة العملاء وصورهم' : 'Clients & Partner Showcases'}
          </h2>
          <p className="text-sm text-[#586069] mt-1">
            {ar
              ? 'أضف العملاء وارفع لكل عميل أي عدد من الصور براحتك (اختيار متعدد دفعة واحدة)، ثم اضغط حفظ.'
              : 'Add clients and upload as many showcase images as you want per client (multi-select supported), then save.'}
          </p>
        </div>
        <button
          type="button"
          className="pill-button cursor-pointer"
          onClick={() => onAdd(`client-${Date.now().toString(36)}`)}
        >
          <Plus size={17} />
          {ar ? 'عميل جديد' : 'Add Client'}
        </button>
      </div>

      {uploadProgress && (
        <div className="p-3.5 rounded-2xl bg-[#EBF7F3] border border-[#1E6B27]/20 text-xs font-semibold text-[#1E6B27]">
          {uploadProgress}
        </div>
      )}

      {ordered.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-[#EBE8DE] text-[#8C959F]">
          <ImageIcon className="w-10 h-10 mx-auto mb-2 opacity-40" />
          <p className="text-sm font-bold">
            {ar ? 'لا يوجد عملاء بعد. أضف أول عميل.' : 'No clients yet. Add your first client.'}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {ordered.map((client, index) => (
            <article key={client.id} className="editor-project">
              <div className="editor-project-heading">
                <div>
                  <span className="eyebrow">
                    {String(index + 1).padStart(2, '0')} · {client.images.length}{' '}
                    {ar ? 'صورة' : 'images'}
                  </span>
                  <h3>{client.name || (ar ? 'عميل جديد' : 'New Client')}</h3>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="round-button"
                    disabled={index === 0}
                    onClick={() => onMove(client.id, -1)}
                    aria-label={ar ? 'نقل لأعلى' : 'Move up'}
                  >
                    <ArrowUp size={17} />
                  </button>
                  <button
                    type="button"
                    className="round-button"
                    disabled={index === ordered.length - 1}
                    onClick={() => onMove(client.id, 1)}
                    aria-label={ar ? 'نقل لأسفل' : 'Move down'}
                  >
                    <ArrowDown size={17} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (
                        confirm(
                          ar
                            ? `هل تريد حذف العميل "${client.name || client.id}"؟`
                            : `Delete client "${client.name || client.id}"?`
                        )
                      ) {
                        onDelete(client.id);
                      }
                    }}
                    className="round-button text-rose-600 hover:bg-rose-50"
                    title={ar ? 'حذف العميل' : 'Delete client'}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <label className="flex items-center gap-3 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={client.published !== false}
                  onChange={(e) =>
                    onSharedChange(client.id, { published: e.target.checked })
                  }
                />
                {ar ? 'ظاهر على الموقع' : 'Visible on website'}
              </label>

              <div className="editor-columns">
                <label className="editor-field">
                  <span>{ar ? 'اسم العميل' : 'Client Name'}</span>
                  <input
                    value={client.name}
                    onChange={(e) => updateClient(client.id, { name: e.target.value })}
                  />
                </label>
                <label className="editor-field">
                  <span>{ar ? 'التصنيف / الوصف المختصر' : 'Subtitle / Industry'}</span>
                  <input
                    value={client.subtitle || ''}
                    placeholder={ar ? 'مثال: الضيافة · السعودية' : 'e.g. Hospitality · Saudi Arabia'}
                    onChange={(e) =>
                      updateClient(client.id, { subtitle: e.target.value })
                    }
                  />
                </label>
              </div>

              <div className="editor-columns">
                <div className="editor-media">
                  <label className="editor-field">
                    <span>{ar ? 'شعار العميل (اختياري)' : 'Client Logo (optional)'}</span>
                    <input
                      value={client.logo || ''}
                      placeholder="/uploads/..."
                      onChange={(e) =>
                        onSharedChange(client.id, { logo: e.target.value || undefined })
                      }
                    />
                  </label>
                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    <label className="editor-upload">
                      <Upload size={15} />
                      <span>
                        {uploadingId === `${client.id}-logo`
                          ? ar
                            ? 'جارٍ الرفع...'
                            : 'Uploading...'
                          : ar
                          ? 'رفع الشعار'
                          : 'Upload Logo'}
                      </span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif"
                        className="sr-only"
                        onChange={(e) => {
                          void handleLogoUpload(client.id, e.target.files?.[0]);
                          e.target.value = '';
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setPickerTarget({ clientId: client.id, mode: 'logo' })
                      }
                      className="editor-upload bg-[#FAF9F5]"
                    >
                      <FolderOpen size={15} />
                      <span>{ar ? 'من المكتبة' : 'Media Library'}</span>
                    </button>
                    {client.logo && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={client.logo}
                        alt={client.name}
                        className="h-10 w-auto object-contain rounded border border-[#EBE8DE] bg-white px-2"
                      />
                    )}
                  </div>
                </div>

                <label className="editor-field">
                  <span>{ar ? 'رابط الموقع (اختياري)' : 'Website URL (optional)'}</span>
                  <input
                    value={client.website || ''}
                    placeholder="https://..."
                    onChange={(e) =>
                      onSharedChange(client.id, { website: e.target.value || undefined })
                    }
                  />
                </label>
              </div>

              {/* Unlimited Client Images Section */}
              <div className="p-5 rounded-2xl bg-[#FAF9F5] border border-[#EBE8DE] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h4 className="text-sm font-black text-[#14171A]">
                      {ar
                        ? `صور العميل (${client.images.length})`
                        : `Client Showcase Images (${client.images.length})`}
                    </h4>
                    <p className="text-xs text-[#586069]">
                      {ar
                        ? 'ارفع أي عدد من الصور مرة واحدة أو أضفها من مكتبة الوسائط.'
                        : 'Select and upload multiple images at once, or pick from the Media Library.'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FF3B53] text-white text-xs font-bold hover:bg-[#E0263E] cursor-pointer transition-colors">
                      <Upload size={15} />
                      <span>
                        {uploadingId === client.id
                          ? ar
                            ? 'جارٍ الرفع...'
                            : 'Uploading...'
                          : ar
                          ? 'رفع صور (متعدد)'
                          : 'Upload Images (Multiple)'}
                      </span>
                      <input
                        type="file"
                        multiple
                        disabled={uploadingId === client.id}
                        accept="image/png,image/jpeg,image/webp,image/gif"
                        className="sr-only"
                        onChange={(e) => {
                          void handleBulkImagesUpload(client, e.target.files);
                          e.target.value = '';
                        }}
                      />
                    </label>

                    <button
                      type="button"
                      onClick={() =>
                        setPickerTarget({ clientId: client.id, mode: 'gallery' })
                      }
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-[#D4D9CD] text-xs font-bold text-[#14171A] hover:bg-[#eef2e8]"
                    >
                      <FolderOpen size={15} />
                      <span>{ar ? 'اختيار من المكتبة' : 'Pick from Library'}</span>
                    </button>
                  </div>
                </div>

                {/* Add image by URL */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={urlInputs[client.id] || ''}
                    onChange={(e) =>
                      setUrlInputs((prev) => ({ ...prev, [client.id]: e.target.value }))
                    }
                    placeholder={
                      ar
                        ? 'أو الصق رابط صورة (/uploads/... أو https://...)'
                        : 'Or paste image URL (/uploads/... or https://...)'
                    }
                    className="flex-1 px-3 py-2 rounded-xl border border-[#D4D9CD] bg-white text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => addImageUrl(client)}
                    className="px-4 py-2 rounded-xl bg-[#14171A] text-white text-xs font-bold hover:bg-[#245f36]"
                  >
                    {ar ? 'إضافة' : 'Add'}
                  </button>
                </div>

                {client.images.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
                    {client.images.map((img, imgIdx) => (
                      <div
                        key={`${img.url}-${imgIdx}`}
                        className="p-3 rounded-2xl bg-white border border-[#EBE8DE] space-y-2.5 flex flex-col justify-between"
                      >
                        <div className="relative h-36 w-full rounded-xl bg-[#FAF8EF] overflow-hidden flex items-center justify-center">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={img.url}
                            alt={img.caption || client.name}
                            className="h-full w-full object-cover"
                          />
                        </div>

                        <input
                          type="text"
                          value={img.caption || ''}
                          placeholder={ar ? 'وصف الصورة (اختياري)' : 'Caption (optional)'}
                          onChange={(e) => {
                            const next = client.images.map((item, j) =>
                              j === imgIdx ? { ...item, caption: e.target.value } : item
                            );
                            onImagesChange(client.id, next);
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-[#EBE8DE] text-xs"
                        />

                        <div className="flex items-center justify-between gap-1 pt-1 border-t border-[#EBE8DE]">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={imgIdx === 0}
                              onClick={() => moveImage(client, imgIdx, -1)}
                              className="p-1.5 rounded-lg border border-[#EBE8DE] disabled:opacity-30 hover:bg-[#FAF8EF]"
                              title={ar ? 'تحريك لليسار' : 'Move earlier'}
                            >
                              {ar ? <ArrowRight size={13} /> : <ArrowLeft size={13} />}
                            </button>
                            <button
                              type="button"
                              disabled={imgIdx === client.images.length - 1}
                              onClick={() => moveImage(client, imgIdx, 1)}
                              className="p-1.5 rounded-lg border border-[#EBE8DE] disabled:opacity-30 hover:bg-[#FAF8EF]"
                              title={ar ? 'تحريك لليمين' : 'Move later'}
                            >
                              {ar ? <ArrowLeft size={13} /> : <ArrowRight size={13} />}
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              onImagesChange(
                                client.id,
                                client.images.filter((_, j) => j !== imgIdx)
                              )
                            }
                            className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                            title={ar ? 'حذف الصورة' : 'Remove image'}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <MediaPickerModal
        open={Boolean(pickerTarget)}
        locale={locale}
        accept="image"
        multiple={pickerTarget?.mode === 'gallery'}
        onClose={() => setPickerTarget(null)}
        onSelect={(urls) => {
          if (!pickerTarget) return;
          if (pickerTarget.mode === 'logo') {
            onSharedChange(pickerTarget.clientId, { logo: urls[0] });
          } else {
            const target = clients.find((c) => c.id === pickerTarget.clientId);
            if (!target) return;
            onImagesChange(target.id, [
              ...target.images,
              ...urls.map((url) => ({ url, caption: '' })),
            ]);
          }
        }}
      />
    </section>
  );
}
