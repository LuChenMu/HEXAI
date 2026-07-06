'use client'

import { useState } from 'react'
import CanvasComponent from '@/components/CanvasComponent'

/**
 * 主页面组件 - 三栏布局
 * 包含 Header、左侧工具栏、中间画布区域、右侧面板
 */
export default function Home() {
  // 左侧栏收起状态
  const [leftCollapsed, setLeftCollapsed] = useState(false)
  // 右侧栏收起状态
  const [rightCollapsed, setRightCollapsed] = useState(false)

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      <header className="h-[60px] bg-white border-b border-gray-200 flex items-center justify-between px-4">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold text-gray-800">HEXAI Canvas</h1>
          <button
            onClick={() => setLeftCollapsed(!leftCollapsed)}
            className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors"
          >
            {leftCollapsed ? '◀' : '▶'}
          </button>
        </div>
        <button
          onClick={() => setRightCollapsed(!rightCollapsed)}
          className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors"
        >
          {rightCollapsed ? '▶' : '◀'}
        </button>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside
          className={`${
            leftCollapsed ? 'w-0 opacity-0' : 'w-[240px]'
          } bg-white border-r border-gray-200 transition-all duration-300 flex flex-col`}
        >
          <div className="p-4 space-y-3">
            <button className="w-full py-3 px-4 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium">
              矩形
            </button>
            <button className="w-full py-3 px-4 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-medium">
              圆形
            </button>
            <button className="w-full py-3 px-4 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors font-medium">
              文字
            </button>
          </div>
        </aside>

        <main className="flex-1 overflow-hidden bg-gray-50">
          <CanvasComponent />
        </main>

        <aside
          className={`${
            rightCollapsed ? 'w-0 opacity-0' : 'w-[320px]'
          } bg-white border-l border-gray-200 transition-all duration-300`}
        >
          <div id="panel" className="h-full"></div>
        </aside>
      </div>
    </div>
  )
}
