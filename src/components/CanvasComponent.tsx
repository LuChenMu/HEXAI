'use client'

import { useEffect, useRef } from 'react'
import * as fabric from 'fabric'

/**
 * Fabric.js 画布组件
 * 实现画布初始化、图片加载、选中拖拽、滚轮缩放、双击删除、等比缩放等功能
 */
export default function CanvasComponent() {
  // 容器引用，用于监听尺寸变化
  const containerRef = useRef<HTMLDivElement>(null)
  // HTML canvas 元素引用
  const canvasRef = useRef<HTMLCanvasElement>(null)
  // Fabric.js Canvas 实例引用
  const fabricCanvasRef = useRef<fabric.Canvas | null>(null)

  useEffect(() => {
    // 检查 DOM 元素是否存在
    if (!canvasRef.current || !containerRef.current) return

    const container = containerRef.current

    // 1. 初始化 Fabric.js Canvas
    // 设置画布尺寸为容器的宽高，白色背景，启用多选
    const canvas = new fabric.Canvas(canvasRef.current, {
      width: container.clientWidth,
      height: container.clientHeight,
      backgroundColor: '#ffffff',
      selection: true,
    })

    fabricCanvasRef.current = canvas

    // 2. 加载图片
    // 使用 picsum.photos 占位图，横向排列（间距 250px）
    const loadImages = async () => {
      const imageUrls = [
        'https://picsum.photos/200/200?random=1',
        'https://picsum.photos/200/200?random=2',
        'https://picsum.photos/200/200?random=3',
      ]

      for (let i = 0; i < imageUrls.length; i++) {
        try {
          const img = await fabric.Image.fromURL(imageUrls[i])
          img.set({
            left: 50 + i * 250,
            top: 50,
            lockUniScaling: true,
          })
          canvas.add(img)
        } catch (error) {
          console.error('加载图片失败:', error)
        }
      }
    }

    loadImages()

    // 5. 滚轮缩放画布
    // 以鼠标当前位置为缩放中心，缩放范围 0.01 - 20
    canvas.on('mouse:wheel', (opt) => {
      const delta = opt.e.deltaY
      let zoom = canvas.getZoom()
      zoom *= 0.999 ** delta
      if (zoom > 20) zoom = 20
      if (zoom < 0.01) zoom = 0.01

      const point = canvas.getPointer(opt.e)
      canvas.zoomToPoint(point, zoom)
      opt.e.preventDefault()
      opt.e.stopPropagation()
    })

    // 6. 双击删除对象
    // 双击画布上的对象将其从画布中移除
    canvas.on('mouse:dblclick', (opt) => {
      const target = opt.target
      if (target) {
        canvas.remove(target)
      }
    })

    // 画布尺寸调整处理函数
    // 当容器尺寸变化时，同步更新 Fabric.js 画布尺寸
    const handleResize = () => {
      if (container && canvas) {
        const newWidth = container.clientWidth
        const newHeight = container.clientHeight
        canvas.setWidth(newWidth)
        canvas.setHeight(newHeight)
        canvas.renderAll()
      }
    }

    // 监听窗口 resize 事件
    window.addEventListener('resize', handleResize)

    // 使用 ResizeObserver 监听容器尺寸变化
    // 当左右侧栏收起/展开时，中间区域尺寸变化会触发此回调
    const resizeObserver = new ResizeObserver(() => {
      requestAnimationFrame(handleResize)
    })
    resizeObserver.observe(container)

    // 组件卸载时清理资源
    return () => {
      window.removeEventListener('resize', handleResize)
      resizeObserver.disconnect()
      canvas.dispose()
    }
  }, [])

  return (
    <div ref={containerRef} className="w-full h-full relative">
      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          height: '100%',
          display: 'block',
        }}
      />
    </div>
  )
}
