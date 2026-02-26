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

    <!-- 数据表格 -->
    <div class="card-section">
      <el-table
        :data="paginatedData"
        stripe
        style="width: 100%"
        @selection-change="selectedRows = $event"
        :header-cell-style="{ background: '#faf7f4', fontWeight: '600' }"
      >
        <el-table-column type="selection" width="50"></el-table-column>
        <el-table-column type="index" label="#" width="50"></el-table-column>
        <el-table-column label="饮品信息" min-width="220">
          <template slot-scope="{ row }">
            <div style="display:flex;align-items:center;gap:10px">
              <div class="drink-thumb" :style="{ background: getDrinkBg(row.category) }">
                <img :src="row.image" :alt="row.name" class="drink-thumb-img" />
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
            <input ref="imageInput" type="file" accept="image/*" style="display:none" @change="handleImageUpload" />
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
    drinkList() {
      return this.$store.state.drinks
    },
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
    getEmptyForm() {
      return { name: '', category: null, price: 12, originalPrice: 15, description: '', rating: 4.5, sales: 0, isHot: false, isNew: false, status: 1, image: '' }
    },
    getDrinkBg(categoryId) {
      const bgs = { 1: '#ffecd2', 2: '#a8edea', 3: '#d4a574', 4: '#a1c4fd', 5: '#ffecd2', 6: '#fbc2eb' }
      return bgs[categoryId] || '#faf7f4'
    },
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
    triggerUpload() {
      this.$refs.imageInput.click()
    },
    handleImageUpload(e) {
      const file = e.target.files[0]
      if (!file) return
      if (file.size > 2 * 1024 * 1024) {
        this.$message.warning('图片大小不能超过 2MB')
        return
      }
      const reader = new FileReader()
      reader.onload = (ev) => {
        this.form.image = ev.target.result
      }
      reader.readAsDataURL(file)
      e.target.value = ''
    },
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
    deleteDrink(row) {
      this.$confirm(`确定要删除「${row.name}」吗？`, '删除确认', { type: 'warning' }).then(() => {
        this.$store.commit('DELETE_DRINK', row.id)
        this.$message.success('删除成功')
      }).catch(() => {})
    },
    batchDelete() {
      const ids = this.selectedRows.map(r => r.id)
      this.$confirm(`确定要删除选中的 ${ids.length} 个饮品吗？`, '批量删除', { type: 'warning' }).then(() => {
        this.$store.commit('BATCH_DELETE_DRINKS', ids)
        this.selectedRows = []
        this.$message.success('批量删除成功')
      }).catch(() => {})
    },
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
