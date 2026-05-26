import { useState, useCallback } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useDropzone } from 'react-dropzone'
import { useTranslation } from 'react-i18next'
import { ontologyApi } from '@/api/ontologies'
import { apiClient } from '@/api/client'
import type { UploadedFile } from '@/types/ontology'
import type { AxiosProgressEvent } from 'axios'
import { BookOpen, CheckCircle2, Download, FileText, Trash2, Upload } from 'lucide-react'

export default function FilesTab({ ontologyId }: { ontologyId: string }) {
  const { t } = useTranslation()
  const qc = useQueryClient()
  const [uploadState, setUploadState] = useState<{ filename: string; current: number; total: number; pct: number } | null>(null)

  const { data: files = [], isLoading } = useQuery({
    queryKey: ['files', ontologyId],
    queryFn: async () => ontologyApi.listFiles(ontologyId) as unknown as UploadedFile[],
  })

  const deleteMut = useMutation({
    mutationFn: (fid: string) => ontologyApi.deleteFile(ontologyId, fid),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['files', ontologyId] }),
  })

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const total = acceptedFiles.length
    for (let i = 0; i < total; i++) {
      const file = acceptedFiles[i]
      setUploadState({ filename: file.name, current: i + 1, total, pct: 0 })
      const fd = new FormData()
      fd.append('file', file)
      try {
        await apiClient.post(`/ontologies/${ontologyId}/files`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
          onUploadProgress: (evt: AxiosProgressEvent) => {
            const pct = evt.total ? Math.round((evt.loaded / evt.total) * 100) : 0
            setUploadState(prev => prev ? { ...prev, pct } : null)
          },
        })
      } catch (e) {
        console.error('Upload failed:', file.name, e)
      }
    }
    setUploadState(null)
    qc.invalidateQueries({ queryKey: ['files', ontologyId] })
  }, [ontologyId, qc])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'text/csv': ['.csv'],
      'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx'],
      'image/png': ['.png'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'text/markdown': ['.md'],
      'text/plain': ['.txt'],
    },
    multiple: true,
  })

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`
  }

  return (
    <div className="space-y-4">
      <section className="space-y-3">
        <div>
          <h3 className="text-base font-semibold text-gray-900">上传前先整理业务知识</h3>
          <p className="text-sm text-gray-500 mt-1">
            LLM 提取质量主要取决于源文档是否明确写出实体、关系、逻辑规则和动作。建议先按模板梳理，再上传模板文档和补充表格。
          </p>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          <a
            href="/docs/upload-business-knowledge-template.md"
            download
            className="border rounded-lg p-4 bg-white hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <FileText size={16} />
              下载填写模板
            </div>
            <p className="text-xs text-gray-500 mt-2">
              按实体、关系、逻辑规则、动作四类结构填写，适合直接上传给 LLM 提取。
            </p>
            <div className="flex items-center gap-1 text-xs text-gray-700 mt-3">
              <Download size={13} />
              Markdown 模板
            </div>
          </a>

          <a
            href="/docs/nano-ontoprompt-upload-guide.html"
            target="_blank"
            rel="noreferrer"
            className="border rounded-lg p-4 bg-white hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <BookOpen size={16} />
              查看上传说明书
            </div>
            <p className="text-xs text-gray-500 mt-2">
              说明推荐格式、填写规则、质量检查清单，以及常见提取问题的修正方法。
            </p>
            <div className="flex items-center gap-1 text-xs text-gray-700 mt-3">
              <BookOpen size={13} />
              HTML 说明书
            </div>
          </a>

          <div className="border rounded-lg p-4 bg-gray-50">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <CheckCircle2 size={16} />
              上传质量检查
            </div>
            <ul className="text-xs text-gray-600 mt-2 space-y-1">
              <li>实体名称前后一致，并填写关键属性。</li>
              <li>关系两端必须来自实体清单。</li>
              <li>规则使用 IF-THEN，动作写明输入和输出。</li>
            </ul>
          </div>
        </div>
      </section>

      <div {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
          uploadState ? 'border-black bg-gray-50 cursor-default' :
          isDragActive ? 'border-black bg-gray-50' : 'border-gray-300 hover:border-gray-400'
        }`}>
        <input {...getInputProps()} disabled={!!uploadState} />
        <Upload className="mx-auto mb-2 text-gray-400" size={32} />
        {uploadState ? (
          <div className="space-y-2">
            <p className="text-sm text-gray-600 font-medium">
              {t('files.uploading', { current: uploadState.current, total: uploadState.total })}
            </p>
            <p className="text-xs text-gray-400 truncate max-w-xs mx-auto" title={uploadState.filename}>
              {uploadState.filename}
            </p>
            <div className="w-full max-w-xs mx-auto bg-gray-200 rounded-full h-1.5">
              <div
                className="h-1.5 rounded-full bg-black transition-all duration-200"
                style={{ width: `${uploadState.pct}%` }}
              />
            </div>
            <p className="text-xs text-gray-400">{uploadState.pct}%</p>
          </div>
        ) : (
          <>
            <p className="text-sm text-gray-700 font-medium mb-1">
              建议优先上传按模板整理后的 Markdown 或 Word 文档
            </p>
            <p className="text-sm text-gray-500">
              {isDragActive ? t('files.drop_release') : t('files.drag_hint')}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              {t('files.supported')}；大量结构化清单可补充上传 XLSX / CSV。
            </p>
          </>
        )}
      </div>

      {isLoading ? <p className="text-gray-400 text-sm">{t('common.loading')}</p> : (
        <div className="bg-white rounded-lg border overflow-hidden">
          {files.length === 0 ? (
            <p className="text-center text-gray-400 py-8 text-sm">{t('files.empty')}</p>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  {[t('files.col_name'), t('files.col_size'), t('files.col_type'), t('files.col_uploaded'), t('files.col_actions')].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-gray-500 font-medium text-xs">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {files.map((f) => (
                  <tr key={f.id} className="border-b">
                    <td className="px-4 py-3">{f.filename}</td>
                    <td className="px-4 py-3 text-gray-500">{formatSize(f.file_size)}</td>
                    <td className="px-4 py-3 text-gray-500">{f.mime_type || '—'}</td>
                    <td className="px-4 py-3 text-gray-500">{new Date(f.created_at).toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => deleteMut.mutate(f.id)}
                        className="text-red-500 hover:text-red-700">
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  )
}
