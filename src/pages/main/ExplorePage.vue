<template>
  <div class="event-container">
    <!-- 事件名稱 -->
    <div class="event-header">
      {{ currentEvent.name }}
    </div>

    <!-- 文字區 -->
    <div
      ref="storyContainer"
      class="story-content"
      @click="nextSegment"
    >
      <transition-group name="fade-slide" tag="div" class="story-list">
        <div
          v-for="(segment, index) in displayedSegments"
          :key="index"
          class="story-segment"
        >
          <div v-if="segment.name" :class="['role-name', getRoleColor(segment.name)]">
            {{ segment.name }}:
          </div>
          <div class="segment-text">{{ segment.text }}</div>
        </div>
      </transition-group>
    </div>

    <!-- ResultCard -->
    <transition name="bounce">
      <div
        v-if="showResult"
        class="result-card"
      >
        <div class="result-title">{{ currentEvent.resultName }}</div>
        <div class="reward-list">
          <div class="reward-item">💰 金幣 +50</div>
          <div class="reward-item">🗡️ 力量 +1</div>
        </div>
      </div>
    </transition>

    <!-- 底部按鈕區 -->
    <div class="event-footer">
      <button
        class="draw-button"
        :disabled="isAnimating"
        @click="drawEvent"
      >
        {{ isAnimating ? '事件進行中...' : '抽取事件' }}
      </button>
      <div class="hint-text">
        點擊文字區顯示下一段
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick } from "vue";

interface StorySegment {
  name: string;
  text: string;
}

interface EventData {
  name: string;
  eventId: number;
  eventStory: StorySegment[];
  resultName: string;
  resultStory: StorySegment[];
}

// 範例事件
const sampleEvent: EventData = {
  name: "熔火之心 -> 燃燒",
  eventId: 1,
  eventStory: [
    { name: "系統", text: "你走到了入口處" },
    { name: "月", text: "好燙" }
  ],
  resultName: "沒燙到",
  resultStory: [
    { name: "月", text: "我閃" }
  ]
};

const currentEvent = ref<EventData>(sampleEvent);
const segmentIndex = ref(0);
const showResult = ref(false);
const storySegments = ref<StorySegment[]>(currentEvent.value.eventStory);
const displayedSegments = ref<StorySegment[]>([storySegments.value[0]]);
const storyContainer = ref<HTMLElement | null>(null);
const isAnimating = ref(false);

function nextSegment() {
  if (!isAnimating.value) return; // 防止多點擊

  if (segmentIndex.value < storySegments.value.length - 1) {
    segmentIndex.value++;
    displayedSegments.value.push(storySegments.value[segmentIndex.value]);
    scrollToBottom();
  } else if (!showResult.value) {
    showResult.value = true;
    storySegments.value = currentEvent.value.resultStory;
    segmentIndex.value = 0;
    displayedSegments.value = [storySegments.value[0]];
    scrollToBottom();
  } else {
    // 事件完全結束
    isAnimating.value = false;
    showResult.value = false;
    displayedSegments.value = []; // 清空舊事件結果
  }
}

import { drawEvent as drawEventAPI} from '../../api/event';
import type { EventDrawRequest, EventDrawResponse } from '../../api/event';
async function drawEvent() {
  if (isAnimating.value) return;
  isAnimating.value = true;

  try {
    // 準備請求資料，這裡的 user_id 和 user_data_id 可以從 store 或 session 取得
    const reqData: EventDrawRequest = {
      map_id: 4,          // TODO: 根據當前地圖填寫
      map_area_id: 9      // TODO: 根據當前地圖區域填寫
    };

    const res: EventDrawResponse = await drawEventAPI(reqData);

    // 更新事件資料
    currentEvent.value = res;
    storySegments.value = res.eventStory;
    segmentIndex.value = 0;
    displayedSegments.value = [storySegments.value[0]];
    showResult.value = false;

    nextTick(scrollToBottom);
  } catch (error) {
    console.error('抽取事件失敗', error);
  } finally {
    // 注意：動畫結束時才設回 false
    // 這裡先保留 true，等事件播放完再設 false
    // isAnimating.value = false;
  }
}

function scrollToBottom() {
  nextTick(() => {
    if (storyContainer.value) {
      storyContainer.value.scrollTop = storyContainer.value.scrollHeight;
    }
  });
}

function getRoleColor(name: string) {
  const colors: Record<string, string> = {
    月: "role-purple",
    系統: "role-gray",
    default: "role-blue"
  };
  return colors[name] || colors.default;
}
</script>

<style lang="scss" scoped>
.event-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  max-width: 100%;   // 限制不超出父容器
  overflow-x: hidden; // 禁止橫向滾動
  background-color: #f0f0f0;
  padding: 0;
}

.event-header {
  background-color: #e2e2e2;
  padding: 12px;
  font-weight: bold;
  font-size: 1.2rem;
  border-bottom: 1px solid #ccc;
  position: sticky;
  top: 0;
  z-index: 10;
}

.story-content {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden; // 禁止橫向滾動
  margin: 16px;
  padding: 16px;
  background-color: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 6px rgba(0,0,0,0.1);
  cursor: pointer;
  word-break: break-word; // 避免文字過長跑出
}

.story-segment {
  padding: 8px;
  background-color: #f9f9f9;
  border-radius: 8px;
}

.role-name {
  font-weight: 600;
  margin-bottom: 4px;
}

.role-purple { color: #8b5cf6; }
.role-gray { color: #6b7280; }
.role-blue { color: #2563eb; }

.segment-text { color: #333; }

.result-card {
  background-color: #fef3c7;
  margin: 24px 16px 0 16px;
  padding: 16px;
  border-radius: 12px;
  box-shadow: 0 2px 6px rgba(0,0,0,0.1);
  text-align: center;
}

.result-title {
  font-weight: bold;
  font-size: 1.1rem;
  margin-bottom: 12px;
}

.story-list, .reward-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 100%; // 防止內部元素橫向超出
  flex-wrap: wrap;  // reward-list 可換行
}

.reward-item {
  max-width: 100%; // 確保不超出
  word-break: break-word;
}

.event-footer {
  position: sticky;
  bottom: 0;
  left: 0;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12px 16px;
  gap: 8px;
  background-color: #f0f0f0;
  z-index: 50;
  box-sizing: border-box; // 包含 padding
}

.draw-button {
  width: 100%;
  padding: 12px 0;
  background: linear-gradient(to right, #f87171, #ec4899);
  color: #fff;
  font-weight: bold;
  border-radius: 12px;
  box-shadow: 0 2px 6px rgba(0,0,0,0.2);
  cursor: pointer;
  transition: transform 0.2s;
  &:hover:enabled {
    transform: scale(1.05);
  }
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}

.hint-text {
  font-size: 0.85rem;
  color: #6b7280;
  text-align: center;
  margin-top: 4px;
}

/* 動畫 */
.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.3s ease;
}
.fade-slide-enter-from {
  opacity: 0;
  transform: translateY(10px);
}
.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

@keyframes bounce {
  0% { transform: scale(0.7); opacity: 0; }
  50% { transform: scale(1.05); opacity: 1; }
  100% { transform: scale(1); }
}
.bounce-enter-active { animation: bounce 0.4s ease; }
</style>
