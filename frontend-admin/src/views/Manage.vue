<template>
  <div class="manage-page page-container">
    <h3 class="section-title">饮品管理</h3>

    <!-- 操作栏 -->
    <div class="card-section toolbar">
      <div class="toolbar-inner">
        <div class="toolbar-left">
          <el-input v-model="search" placeholder="搜索饮品名称" prefix-icon="el-icon-search" clearable style="width:240px"></el-input>
          <el-select v-model="filterCategory" placeholder="分类筛选" clearable style="width:160px">
            <el-option v-for="cat in categories" :key="cat.id" :label="cat.icon + ' ' + cat.name" :value="cat.id"></el-option>
          </el-select>
          <el-select v-model="filterStatus" placeholder="状态筛选" clearable style="width:120px">
            <el-option label="上架中" :value="1"></el-option>
            <el-option label="已下架" :value="0"></el-option>
          </el-select>
        </div>
        <div class="toolbar-right">
          <el-button type="primary" icon="el-icon-plus" @click="openForm()">新增饮品</el-button>
          <el-button type="danger" icon="el-icon-delete" :disabled="!selectedRows.length" @click="batchDelete">
            批量删除 ({{ selectedRows.length }})
          </el-button>
        </div>
      </div>
    </div>

    <!-- 数据表格 - 固定表头 + 限制最大高度，避免大量数据时 DOM 过多 -->
    <div class="card-section">
      <el-table
        :data="paginatedData"
        stripe
        style="width: 100%"
        max-height="520"
        @selection-change="selectedRows = $event"
        :header-cell-style="{ background: '#faf7f4', fontWeight: '600' }"
      >
        <el-table-column type="selection" width="50"></el-table-column>
        <el-table-column type="index" label="#" width="50"></el-table-column>
        <el-table-column label="饮品信息" min-width="220">
          <template slot-scope="{ row }">
            <div style="display:flex;align-items:center;gap:10px">
              <div class="drink-thumb" :style="{ background: getDrinkBg(row.category) }">
                <img v-lazy-img="row.image" :alt="row.name" class="drink-thumb-img" />
              </div>
              <div>
                <div style="font-weight:600">{{ row.name }}</div>
                <div style="font-size:12px;color:#7f8c8d">{{ row.categoryName || '' }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="价格" width="140">
          <template slot-scope="{ row }">
            <span style="color:#e74c3c;font-weight:600">¥{{ row.price }}</span>
            <span style="text-decoration:line-through;color:#bdc3c7;margin-left:4px;font-size:12px">¥{{ row.originalPrice }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="sales" label="月销量" width="90" sortable></el-table-column>
        <el-table-column prop="rating" label="评分" width="80" sortable></el-table-column>
        <el-table-column label="标签" width="120">
          <template slot-scope="{ row }">
            <el-tag v-if="row.isHot" size="mini" type="warning" style="margin-right:4px">热卖</el-tag>
            <el-tag v-if="row.isNew" size="mini" type="danger">新品</el-tag>
            <span v-if="!row.isHot && !row.isNew" style="color:#bdc3c7">-</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="90">
          <template slot-scope="{ row }">
            <el-switch v-model="row.status" :active-value="1" :inactive-value="0" active-color="#27ae60" @change="toggleStatus(row)"></el-switch>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="160" fixed="right">
          <template slot-scope="{ row }">
            <el-button type="primary" size="mini" icon="el-icon-edit" circle @click="openForm(row)"></el-button>
            <el-button type="danger" size="mini" icon="el-icon-delete" circle @click="deleteDrink(row)"></el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrap">
        <el-pagination
          background
          layout="total, sizes, prev, pager, next"
          :total="filteredData.length"
          :page-size="pageSize"
          :page-sizes="[10, 15, 20]"
          :current-page.sync="currentPage"
          @size-change="pageSize = $event; currentPage = 1"
        ></el-pagination>
      </div>
    </div>

    <!-- 新增/编辑弹窗 -->
    <el-dialog :title="isEdit ? '编辑饮品' : '新增饮品'" :visible.sync="formVisible" width="640px" :close-on-click-modal="false">
      <el-form ref="drinkForm" :model="form" :rules="formRules" label-width="100px" class="manage-form">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="饮品名称" prop="name">
              <el-input v-model="form.name" placeholder="请输入饮品名称" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="所属分类" prop="category">
              <el-select v-model="form.category" placeholder="请选择分类" style="width:100%">
                <el-option v-for="cat in categories" :key="cat.id" :label="cat.icon + ' ' + cat.name" :value="cat.id"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="饮品图片">
          <div class="image-upload-area">
            <div v-if="form.image" class="image-preview">
              <img :src="form.image" alt="饮品图片" />
              <div class="image-preview-actions">
                <i class="el-icon-delete" @click="form.image = ''"></i>
              </div>
            </div>
            <div v-else class="image-upload-btn" @click="triggerUpload">
              <i class="el-icon-plus"></i>
              <span>上传图片</span>
            </div>
            <input ref="imageInput" type="file" accept=".jpg,.jpeg,.png,.gif,.webp" style="display:none" @change="handleImageUpload" />
          </div>
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="售价(元)" prop="price">
              <el-input-number v-model="form.price" :min="1" :max="100" :precision="0" controls-position="right" style="width:100%"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="原价(元)" prop="originalPrice">
              <el-input-number v-model="form.originalPrice" :min="1" :max="100" :precision="0" controls-position="right" style="width:100%"></el-input-number>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="饮品描述" prop="description">
          <el-input v-model="form.description" type="textarea" :rows="2" placeholder="请输入饮品描述" maxlength="100" show-word-limit></el-input>
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="评分">
              <el-rate v-model="form.rating" allow-half show-score text-color="#f39c12"></el-rate>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="月销量">
              <el-input-number v-model="form.sales" :min="0" :max="99999" controls-position="right" style="width:100%"></el-input-number>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="8">
            <el-form-item label="热卖标签">
              <el-switch v-model="form.isHot" active-color="#f39c12"></el-switch>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="新品标签">
              <el-switch v-model="form.isNew" active-color="#e74c3c"></el-switch>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="上架状态">
              <el-switch v-model="form.status" :active-value="1" :inactive-value="0" active-color="#27ae60"></el-switch>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <span slot="footer">
        <el-button @click="formVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitForm">{{ isEdit ? '保存修改' : '确认新增' }}</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { categories } from '@/mock/data'

export default {
  name: 'ManageView',
  data() {
    return {
      categories,
      search: '',
      filterCategory: null,
      filterStatus: null,
      currentPage: 1,
      pageSize: 10,
      selectedRows: [],
      formVisible: false,
      isEdit: false,
      editId: null,
      submitting: false,
      form: this.getEmptyForm(),
      formRules: {
        name: [{ required: true, message: '请输入饮品名称', trigger: 'blur' }],
        category: [{ required: true, message: '请选择分类', trigger: 'change' }],
        price: [{ required: true, message: '请输入售价', trigger: 'blur' }],
        originalPrice: [{ required: true, message: '请输入原价', trigger: 'blur' }],
        description: [{ required: true, message: '请输入描述', trigger: 'blur' }]
      }
    }
  },
  computed: {
    /** 从 Vuex 获取完整饮品列表（包含上架和下架） */
    drinkList() {
      return this.$store.state.drinks
    },
    /**
     * 根据搜索关键词、分类、状态筛选饮品列表
     * 用于管理页面的数据表格展示
     */
    filteredData() {
      let list = [...this.drinkList]
      if (this.search) list = list.filter(d => d.name.includes(this.search))
      if (this.filterCategory) list = list.filter(d => d.category === this.filterCategory)
      if (this.filterStatus !== null && this.filterStatus !== '') list = list.filter(d => d.status === this.filterStatus)
      return list
    },
    paginatedData() {
      const start = (this.currentPage - 1) * this.pageSize
      return this.filteredData.slice(start, start + this.pageSize)
    }
  },
  methods: {
    /** 返回空白的饮品表单初始值 */
    getEmptyForm() {
      return { name: '', category: null, price: 12, originalPrice: 15, description: '', rating: 4.5, sales: 0, isHot: false, isNew: false, status: 1, image: '' }
    },
    /**
     * 根据分类 ID 返回缩略图背景色
     * @param {number} categoryId - 分类 ID
     * @returns {string} 背景色值
     */
    getDrinkBg(categoryId) {
      const bgs = { 1: '#ffecd2', 2: '#a8edea', 3: '#d4a574', 4: '#a1c4fd', 5: '#ffecd2', 6: '#fbc2eb' }
      return bgs[categoryId] || '#faf7f4'
    },
    /**
     * 打开新增/编辑弹窗
     * @param {Object} [row] - 编辑时传入饮品对象，新增时不传
     */
    openForm(row) {
      if (row) {
        this.isEdit = true
        this.editId = row.id
        this.form = { ...row }
      } else {
        this.isEdit = false
        this.editId = null
        this.form = this.getEmptyForm()
      }
      this.formVisible = true
      this.$nextTick(() => { this.$refs.drinkForm && this.$refs.drinkForm.clearValidate() })
    },
    /** 触发隐藏的 file input 点击，打开文件选择器 */
    triggerUpload() {
      this.$refs.imageInput.click()
    },
    /**
     * 图片上传处理 - 严格安全验证（含详细错误提示）
     *
     * 验证流程：
     * 1. 检查文件是否存在
     * 2. 检查文件扩展名是否在白名单内（.jpg/.jpeg/.png/.gif/.webp）
     * 3. 检查文件大小（不超过 2MB）
     * 4. 检查图片尺寸（建议不超过 4096×4096）
     * 5. 通过文件头魔数（magic number）校验真实文件类型，防止伪造
     * 6. 通过所有验证后才读取为 Base64 DataURL
     *
     * @param {Event} e - input[type=file] 的 change 事件
     */
    async handleImageUpload(e) {
      const file = e.target.files[0]
      if (!file) return

      // 允许的文件扩展名白名单及对应的友好名称
      const allowedFormats = {
        '.jpg': 'JPEG', '.jpeg': 'JPEG', '.png': 'PNG', '.gif': 'GIF', '.webp': 'WebP'
      }
      const allowedExtensions = Object.keys(allowedFormats)
      const fileName = file.name.toLowerCase()
      const ext = fileName.substring(fileName.lastIndexOf('.'))

      // 1. 扩展名白名单校验
      if (!allowedExtensions.includes(ext)) {
        const supportedList = [...new Set(Object.values(allowedFormats))].join('、')
        this.$message({
          type: 'warning',
          message: `不支持的文件格式「${ext}」，仅支持 ${supportedList} 格式的图片`,
          duration: 4000
        })
        e.target.value = ''
        return
      }

      // 2. 文件大小校验（2MB）
      const maxSizeMB = 2
      const fileSizeMB = file.size / 1024 / 1024
      if (file.size > maxSizeMB * 1024 * 1024) {
        this.$message({
          type: 'warning',
          message: `图片大小超出限制：当前 ${fileSizeMB.toFixed(2)}MB，最大允许 ${maxSizeMB}MB。建议使用 TinyPNG 等工具压缩后重试`,
          duration: 5000
        })
        e.target.value = ''
        return
      }

      // 3. 图片尺寸校验（防止超大分辨率图片导致浏览器卡顿）
      try {
        const dimensions = await this.getImageDimensions(file)
        const maxDimension = 4096
        if (dimensions.width > maxDimension || dimensions.height > maxDimension) {
          this.$message({
            type: 'warning',
            message: `图片分辨率过大（${dimensions.width}×${dimensions.height}），建议不超过 ${maxDimension}×${maxDimension} 像素`,
            duration: 5000
          })
          e.target.value = ''
          return
        }
      } catch {
        // 尺寸校验失败不阻断流程，仅记录警告
        console.warn('[图片上传] 无法读取图片尺寸，跳过尺寸校验')
      }

      // 4. 文件头魔数校验 - 读取前 12 字节验证真实文件类型
      try {
        const detectedType = await this.detectImageType(file)
        if (!detectedType) {
          this.$message({
            type: 'error',
            message: `文件内容与扩展名「${ext}」不匹配，疑似非图片文件。请确认上传的是真实图片`,
            duration: 5000
          })
          e.target.value = ''
          return
        }
        // 检测到的类型与扩展名是否一致（宽松匹配：jpg/jpeg 视为同一类型）
        const extNormalized = ext === '.jpg' ? '.jpeg' : ext
        const detectedExt = detectedType === 'jpeg' ? '.jpeg' : `.${detectedType}`
        if (extNormalized !== detectedExt) {
          this.$message({
            type: 'warning',
            message: `文件实际格式为 ${detectedType.toUpperCase()}，但扩展名为「${ext}」。已按实际格式处理`,
            duration: 4000
          })
        }
      } catch (err) {
        this.$message({
          type: 'error',
          message: `文件读取失败：${err.message || '未知错误'}，请检查文件是否损坏后重试`,
          duration: 5000
        })
        e.target.value = ''
        return
      }

      // 5. 通过所有验证，读取为 DataURL
      const reader = new FileReader()
      reader.onload = (ev) => {
        this.form.image = ev.target.result
        this.$message.success('图片上传成功')
      }
      reader.onerror = () => {
        this.$message.error('图片读取失败，请重试或更换图片')
      }
      reader.readAsDataURL(file)
      e.target.value = ''
    },
    /**
     * 检测图片文件的真实类型（通过文件头魔数）
     * 比单纯检查扩展名更安全，可防止伪造文件类型
     *
     * 支持的格式及对应魔数：
     * - JPEG: FF D8 FF
     * - PNG:  89 50 4E 47
     * - GIF:  47 49 46 38
     * - WebP: 52 49 46 46 ... 57 45 42 50 (RIFF....WEBP)
     *
     * @param {File} file - 待校验的文件
     * @returns {Promise<string|null>} 检测到的类型（'jpeg'/'png'/'gif'/'webp'），无法识别返回 null
     */
    detectImageType(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => {
          const header = new Uint8Array(reader.result)
          // JPEG: FF D8 FF
          if (header[0] === 0xFF && header[1] === 0xD8 && header[2] === 0xFF) return resolve('jpeg')
          // PNG: 89 50 4E 47 0D 0A 1A 0A
          if (header[0] === 0x89 && header[1] === 0x50 && header[2] === 0x4E && header[3] === 0x47) return resolve('png')
          // GIF: 47 49 46 38 (GIF8)
          if (header[0] === 0x47 && header[1] === 0x49 && header[2] === 0x46 && header[3] === 0x38) return resolve('gif')
          // WebP: RIFF....WEBP
          if (header[0] === 0x52 && header[1] === 0x49 && header[2] === 0x46 && header[3] === 0x46 &&
              header[8] === 0x57 && header[9] === 0x45 && header[10] === 0x42 && header[11] === 0x50) return resolve('webp')
          resolve(null)
        }
        reader.onerror = () => reject(new Error('无法读取文件头部数据'))
        reader.readAsArrayBuffer(file.slice(0, 12))
      })
    },
    /**
     * 获取图片文件的宽高尺寸
     * 通过创建临时 Image 对象加载 ObjectURL 来读取
     *
     * @param {File} file - 图片文件
     * @returns {Promise<{width: number, height: number}>} 图片尺寸
     */
    getImageDimensions(file) {
      return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file)
        const img = new Image()
        img.onload = () => {
          URL.revokeObjectURL(url)
          resolve({ width: img.naturalWidth, height: img.naturalHeight })
        }
        img.onerror = () => {
          URL.revokeObjectURL(url)
          reject(new Error('无法加载图片'))
        }
        img.src = url
      })
    },
    /**
     * 提交新增/编辑表单
     * 先进行表单验证，通过后模拟 600ms 延迟提交
     * 新增时自动生成递增 ID，编辑时保留原 ID
     */
    submitForm() {
      this.$refs.drinkForm.validate(valid => {
        if (!valid) return
        this.submitting = true
        setTimeout(() => {
          const catObj = this.categories.find(c => c.id === this.form.category)
          if (this.isEdit) {
            this.$store.commit('UPDATE_DRINK', { ...this.form, id: this.editId, categoryName: catObj?.name || '' })
            this.$message.success('饮品修改成功')
          } else {
            const newId = this.drinkList.length > 0 ? Math.max(...this.drinkList.map(d => d.id)) + 1 : 1
            this.$store.commit('ADD_DRINK', { ...this.form, id: newId, categoryName: catObj?.name || '' })
            this.$message.success('饮品新增成功')
          }
          this.submitting = false
          this.formVisible = false
        }, 600)
      })
    },
    /**
     * 删除单个饮品（需用户确认）
     * @param {Object} row - 待删除的饮品对象
     */
    deleteDrink(row) {
      this.$confirm(`确定要删除「${row.name}」吗？`, '删除确认', { type: 'warning' }).then(() => {
        this.$store.commit('DELETE_DRINK', row.id)
        this.$message.success('删除成功')
      }).catch(() => {})
    },
    /** 批量删除选中的饮品（需用户确认） */
    batchDelete() {
      const ids = this.selectedRows.map(r => r.id)
      this.$confirm(`确定要删除选中的 ${ids.length} 个饮品吗？`, '批量删除', { type: 'warning' }).then(() => {
        this.$store.commit('BATCH_DELETE_DRINKS', ids)
        this.selectedRows = []
        this.$message.success('批量删除成功')
      }).catch(() => {})
    },
    /**
     * 切换饮品上下架状态
     * @param {Object} row - 饮品对象（status 已被 el-switch 修改）
     */
    toggleStatus(row) {
      this.$store.commit('UPDATE_DRINK', { ...row })
      this.$message.success(`${row.name} 已${row.status ? '上架' : '下架'}`)
    }
  }
}
</script>

<style lang="scss" scoped>
.toolbar {
  margin-bottom: $spacing-md;
}

.toolbar-inner {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: $spacing-sm;
}

.toolbar-left {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: $spacing-sm;
}

.toolbar-right {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: $spacing-sm;
  flex-shrink: 0;
}

.drink-thumb {
  width: 44px;
  height: 44px;
  border-radius: $radius-sm;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  flex-shrink: 0;
  overflow: hidden;
  .drink-thumb-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.pagination-wrap {
  display: flex;
  justify-content: center;
  margin-top: $spacing-lg;
}

/* 图片上传 */
.image-upload-area {
  display: flex;
  align-items: center;
}

.image-preview {
  width: 100px;
  height: 100px;
  border-radius: $radius-sm;
  overflow: hidden;
  position: relative;
  border: 1px solid $border-light;
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .image-preview-actions {
    position: absolute;
    inset: 0;
    background: rgba(0,0,0,0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    opacity: 0;
    transition: opacity 0.3s;
    i {
      color: #fff;
      font-size: 20px;
      cursor: pointer;
    }
  }
  &:hover .image-preview-actions {
    opacity: 1;
  }
}

.image-upload-btn {
  width: 100px;
  height: 100px;
  border: 2px dashed $border-light;
  border-radius: $radius-sm;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s;
  color: $text-placeholder;
  &:hover {
    border-color: $primary-color;
    color: $primary-color;
  }
  i {
    font-size: 24px;
    margin-bottom: 4px;
  }
  span {
    font-size: $font-xs;
  }
}

/* 弹窗内数字输入框修复 */
.manage-form {
  ::v-deep .el-input-number {
    .el-input__inner {
      text-align: left;
      padding-left: 12px;
    }
  }
}
</style>
