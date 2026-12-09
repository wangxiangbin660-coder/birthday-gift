
import type { CSSProperties, ChangeEvent } from 'react';
import type { CardData } from '../types/card';

interface CardEditorProps {
  data: CardData;
  onChange: (data: CardData) => void;
}

export default function CardEditor({ data, onChange }: CardEditorProps) {
  const updateField = (
    field: keyof Omit<CardData, 'photoUrls'>,
    value: string
  ) => {
    onChange({
      ...data,
      [field]: value,
    });
  };

  const inputStyle: CSSProperties = {
    width: '100%',
    padding: '10px 12px',
    marginTop: '6px',
    marginBottom: '16px',
    boxSizing: 'border-box',
    border: '1px solid #c9b98b',
    borderRadius: '6px',
    background: '#fffdf8',
    color: '#333',
    fontSize: '14px',
  };

  const labelStyle: CSSProperties = {
    display: 'block',
    color: '#6b5632',
    fontSize: '14px',
    fontWeight: 600,
  };

  const handlePhotoChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const files: File[] = [];
    const fileList = e.currentTarget.files;

    if (fileList) {
      for (let i = 0; i < fileList.length; i++) {
        const file = fileList.item(i);
        if (file) {
          files.push(file);
        }
      }
    }

    e.target.value = '';

    if (files.length === 0) return;

    const remaining = 12 - data.photoUrls.length;

    if (remaining <= 0) {
      alert('最多只能上传12张照片！');
      return;
    }

    const selectedFiles: File[] = files.slice(0, remaining);

    if (files.length > remaining) {
      alert(`最多还能添加${remaining}张照片，本次只会添加前${remaining}张。`);
    }

    const validFiles: File[] = selectedFiles.filter((file: File) => {
      if (!file.type.startsWith('image/')) {
        alert(`${file.name} 不是图片文件，已跳过。`);
        return false;
      }

      if (file.size > 5 * 1024 * 1024) {
        alert(`${file.name} 超过5MB，已跳过。`);
        return false;
      }

      return true;
    });

    try {
      const photoResults = await Promise.all(
        validFiles.map((file: File) => {
          return new Promise<string>((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = () => {
              if (typeof reader.result === 'string') {
                resolve(reader.result);
              } else {
                reject(new Error('图片读取失败'));
              }
            };

            reader.onerror = () => reject(new Error('图片读取失败'));
            reader.readAsDataURL(file);
          });
        })
      );

      onChange({
        ...data,
        photoUrls: [...data.photoUrls, ...photoResults],
      });
    } catch {
      alert('有照片读取失败，请重新选择。');
    }
  };

  const removePhoto = (index: number) => {
    onChange({
      ...data,
      photoUrls: data.photoUrls.filter((_, i) => i !== index),
    });
  };

  return (
    <div
      style={{
        width: '320px',
        maxWidth: '100%',
        padding: '22px',
        borderRadius: '12px',
        background: '#f7f1e5',
        boxShadow: '0 8px 30px rgba(0,0,0,0.18)',
        boxSizing: 'border-box',
      }}
    >
      <h2 style={{ color: '#8b6b35', marginTop: 0 }}>
        贺卡编辑器
      </h2>

      <label style={labelStyle}>
        收件人姓名
        <input
          style={inputStyle}
          value={data.recipientName}
          onChange={(e) => updateField('recipientName', e.target.value)}
          placeholder="例如：亲爱的张三"
        />
      </label>

      <label style={labelStyle}>
        祝福标题
        <input
          style={inputStyle}
          value={data.greetingTitle}
          onChange={(e) => updateField('greetingTitle', e.target.value)}
          placeholder="例如：生日快乐"
        />
      </label>

      <label style={labelStyle}>
        祝福正文
        <textarea
          style={{ ...inputStyle, minHeight: '90px', resize: 'vertical' }}
          value={data.greetingMessage}
          onChange={(e) => updateField('greetingMessage', e.target.value)}
          placeholder="写下你的专属祝福..."
        />
      </label>

      <label style={labelStyle}>
        发送人署名
        <input
          style={inputStyle}
          value={data.senderName}
          onChange={(e) => updateField('senderName', e.target.value)}
          placeholder="例如：你的朋友"
        />
      </label>

      <label style={labelStyle}>
        日期
        <input
          style={inputStyle}
          value={data.date}
          onChange={(e) => updateField('date', e.target.value)}
          placeholder="例如：2026.12.09"
        />
      </label>

      <label style={labelStyle}>
        火漆印字母
        <input
          style={inputStyle}
          value={data.sealLetter}
          maxLength={1}
          onChange={(e) =>
            updateField('sealLetter', e.target.value.toUpperCase())
          }
          placeholder="例如：M"
        />
      </label>

      <div style={{ marginTop: '8px' }}>
        <label style={labelStyle}>
          上传专属照片（最多12张）
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handlePhotoChange}
            style={{ ...inputStyle, padding: '8px' }}
          />
        </label>

        <p
          style={{
            color: '#8b6b35',
            fontSize: '12px',
            marginTop: '-8px',
            marginBottom: '12px',
          }}
        >
          已添加 {data.photoUrls.length} / 12 张，可继续选择照片追加。
        </p>

        {data.photoUrls.length > 0 && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '8px',
            }}
          >
            {data.photoUrls.map((photo, index) => (
              <div
                key={index}
                style={{
                  position: 'relative',
                  background: '#fff',
                  padding: '4px',
                  borderRadius: '5px',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                }}
              >
                <img
                  src={photo}
                  alt={`照片${index + 1}`}
                  style={{
                    width: '100%',
                    height: '75px',
                    objectFit: 'cover',
                    display: 'block',
                    borderRadius: '3px',
                  }}
                />

                <button
                  type="button"
                  onClick={() => removePhoto(index)}
                  style={{
                    width: '100%',
                    marginTop: '4px',
                    padding: '4px',
                    border: 'none',
                    borderRadius: '4px',
                    background: '#8b6b35',
                    color: '#fff',
                    fontSize: '11px',
                    cursor: 'pointer',
                  }}
                >
                  删除
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
