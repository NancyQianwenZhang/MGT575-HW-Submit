// ── YouTube tool declarations (for Gemini function calling) ───────────────────

export const YOUTUBE_TOOL_DECLARATIONS = [
  {
    name: 'compute_stats_json',
    description: 'Computes mean, median, std, min, max for any numeric field in the loaded YouTube channel data (e.g. view_count, likes, comments).',
    parameters: {
      type: 'OBJECT',
      properties: {
        field: {
          type: 'STRING',
          description: 'Numeric field name, e.g. view_count, likes, comments.',
        },
      },
      required: ['field'],
    },
  },
  {
    name: 'play_video',
    description: 'Plays a video from the channel data by title. Opens YouTube search for that title in a new tab.',
    parameters: {
      type: 'OBJECT',
      properties: {
        title: {
          type: 'STRING',
          description: 'Video title from the channel data.',
        },
      },
      required: ['title'],
    },
  },
  {
    name: 'plot_metric_vs_time',
    description: 'Plots a numeric field (e.g. views, likes, comments) vs time for videos in the channel data.',
    parameters: {
      type: 'OBJECT',
      properties: {
        field: {
          type: 'STRING',
          description: 'Numeric field name to plot, e.g. view_count, likes, comments.',
        },
      },
      required: ['field'],
    },
  },
  {
    name: 'generateImage',
    description: 'Generates an image based on a text prompt. Can use an anchor image if provided.',
    parameters: {
      type: 'OBJECT',
      properties: {
        prompt: {
          type: 'STRING',
          description: 'Text description for the image to generate.',
        },
      },
      required: ['prompt'],
    },
  },
];

// ── Helpers: get videos array from channel data ──────────────────────────────
function getVideos(channelData) {
  if (!channelData) return [];
  if (Array.isArray(channelData)) return channelData;
  return channelData.videos || channelData.items || [];
}

function resolveField(videos, fieldName) {
  if (!videos.length || !fieldName) return fieldName;
  const keys = Object.keys(videos[0]);
  if (keys.includes(fieldName)) return fieldName;
  const norm = (s) => s.toLowerCase().replace(/[\s_-]+/g, '');
  const target = norm(fieldName);
  return keys.find((k) => norm(k) === target) || fieldName;
}

const numericValues = (videos, col) =>
  videos.map((r) => parseFloat(r[col])).filter((v) => !isNaN(v));

const median = (sorted) =>
  sorted.length % 2 === 0
    ? (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2
    : sorted[Math.floor(sorted.length / 2)];

const fmt = (n) => +n.toFixed(4);

// ── Executor ─────────────────────────────────────────────────────────────────

export function executeYouTubeTool(toolName, args, channelData) {
  const videos = getVideos(channelData);

  switch (toolName) {
    case 'compute_stats_json': {
      const field = resolveField(videos, args.field);
      const vals = numericValues(videos, field);
      if (!vals.length)
        return {
          error: `No numeric values for field "${field}". Available: ${videos.length ? Object.keys(videos[0]).join(', ') : 'none'}.`,
        };
      const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
      const sorted = [...vals].sort((a, b) => a - b);
      const variance = vals.reduce((a, b) => a + (b - mean) ** 2, 0) / vals.length;
      return {
        field,
        count: vals.length,
        mean: fmt(mean),
        median: fmt(median(sorted)),
        std: fmt(Math.sqrt(variance)),
        min: Math.min(...vals),
        max: Math.max(...vals),
      };
    }

    case 'play_video': {
      const title = args.title || '';
      const video = videos.find(
        (v) => v.title && v.title.toLowerCase().includes(String(title).toLowerCase())
      ) || { title: title || 'Video', thumbnail_url: null };
      return {
        _toolType: 'play_video',
        title: video.title || title,
        thumbnail_url: video.thumbnail_url || video.thumbnail || null,
        search_url: `https://youtube.com/results?search_query=${encodeURIComponent(video.title || title)}`,
      };
    }

    case 'plot_metric_vs_time': {
      const field = resolveField(videos, args.field);
      const timeKey = videos.length
        ? Object.keys(videos[0]).find(
            (k) => /date|time|published|upload/i.test(k)
          ) || 'index'
        : 'index';
      const data = videos.map((v, i) => {
        const x = timeKey === 'index' ? i + 1 : (v[timeKey] || `${i + 1}`);
        const y = parseFloat(v[field]);
        return { name: String(x).slice(0, 20), value: !isNaN(y) ? y : 0, index: i + 1 };
      });
      return {
        _chartType: 'metric_vs_time',
        field,
        data,
      };
    }

    case 'generateImage': {
      const prompt = args.prompt || 'Generated image';
      return {
        _toolType: 'generateImage',
        prompt,
        image_url: 'https://placehold.co/400x300/6366f1/ffffff?text=Generated+Image',
        placeholder: true,
      };
    }

    default:
      return { error: `Unknown tool: ${toolName}` };
  }
}
