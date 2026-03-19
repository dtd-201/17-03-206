import React, { useEffect, useState } from "react";
import { Button, Form, Input, InputNumber, message, Table, Space } from "antd";
import axios from "axios";
import { saveAs } from "file-saver";
import api from "./services/api";

const App = () => {
  const [form] = Form.useForm();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [currentId, setCurrentId] = useState(null);

  const getPots = async () => {
    setLoading(true);
    try {
      const res = await api.get("/posts");
      setData(res.data.slice(0, 10));
    } catch (err) {
      message.error("Lỗi load data!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getPots();
  }, []);

  const onFinish = async (values) => {
    setLoading(true);
    try {
      if (currentId) {
        await api.put(`/posts/${currentId}`, values);
        message.success("Cập nhật thành công!");
      } else {
        await api.post("/posts", values);
        message.success("Thêm thành công!");
      }

      form.resetFields();
      setCurrentId(null);
      getPots();
    } catch (err) {
      message.error("Có lỗi xảy ra!");
    } finally {
      setLoading(false);
    }
  };

  // EDIT
  const handleEdit = (record) => {
    form.setFieldsValue(record);
    setIsEdit(true);
    setCurrentId(record.id);
  };

  // DELETE
  const handleDelete = async (id) => {
    setLoading(true);
    try {
      await api.delete(`/posts/${id}`);
      message.success("Xóa thành công!");
      await getPots();
    } catch (err) {
      message.error("Lỗi khi xóa!");
    } finally {
      setLoading(false);
    }
  };

  
  const downloadFile = async () => {
    const res = await axios.get(
      "https://raw.githubusercontent.com/cs109/2014_data/master/countries.csv",
      {
        responseType: "blob",
      }
    );

    const blob = new Blob([res.data], { type: "text/csv" });

    saveAs(blob, "airtravel.csv");
  };


  const columns = [
    {
      title: "ID",
      dataIndex: "id",
    },
    {
      title: "Title",
      dataIndex: "title",
    },
    {
      title: "Body",
      dataIndex: "body",
    },
    {
      title: "UserId",
      dataIndex: "userId",
    },
    {
      title: "Action",
      render: (_, record) => (
        <Space>
          <Button onClick={() => handleEdit(record)}>Edit</Button>
          <Button danger onClick={() => handleDelete(record.id)}>
            Delete
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ maxWidth: 800, margin: "30px auto" }}>
      <Form form={form} layout="vertical" onFinish={onFinish}>
        <Form.Item name="title" label="Title" rules={[{ required: true }]}>
          <Input />
        </Form.Item>

        <Form.Item name="body" label="Body" rules={[{ required: true }]}>
          <Input />
        </Form.Item>

        <Form.Item name="userId" label="UserId" rules={[{ required: true }]}>
          <InputNumber style={{ width: "100%" }} />
        </Form.Item>

        <Button type="primary" htmlType="submit" loading={loading}>
          {isEdit ? "Update" : "Create"}
        </Button>
      </Form>

      <Table
        style={{ marginTop: 30 }}
        dataSource={data}
        columns={columns}
        rowKey="id"
        loading={loading}
      />

      <Button danger onClick = {() =>downloadFile()}>
        DownLoad CSV
      </Button>
    </div>
  );
};

export default App;