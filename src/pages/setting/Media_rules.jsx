import React, { useEffect, useState } from "react";
import { Header, Navbar } from "../../components";
import { GridTable } from "../../libs/media_rule_grid";
import { useNavigate } from "react-router-dom";
import useCheckPermission from "../../libs/useCheckPermission";
import User from "../../libs/admin";
import Permission from "../../libs/permission";
import Swal from "sweetalert2";
import Filter from "../../components/Filter";
import EmptyState from "../../components/EmptyState";

const Media_rules = () => {
  const navigate = useNavigate();
  useCheckPermission();

  const [media_rules, setMediaRulesData] = useState([]);
  const [page_permission, setPagePermission] = useState([]);
  const [filter_screen, setFilterScreen] = useState([]);
  const [searchTerm, setSearchTerm] = useState(null);
  const [rules_loaded, setRulesLoaded] = useState(false);

  useEffect(() => {
    getMediaRulesData();
  }, [searchTerm]);

  useEffect(() => {
    setPermission();
  }, []);

  const getMediaRulesData = async () => {
    try {
      await loadMediaRulesData();
    } finally {
      setRulesLoaded(true);
    }
  };

  const loadMediaRulesData = async () => {
    const { token } = User.getCookieData();
    const media_rules = await User.getMediaRules(token);
    setMediaRulesData(media_rules);

    if (searchTerm === null) {
      const media_rules = await User.getMediaRules(token);
      setMediaRulesData(media_rules);
    } else {
      const media_rules = await User.getMediaRules(token, searchTerm);
      setMediaRulesData(media_rules);
    }
  };

  const setPermission = async () => {
    const { user } = User.getCookieData();
    const { permissions } = Permission.convertNewPermissionValuesToBoolean([
      user,
    ]);
    if (!permissions.mdRule.view) {
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด!",
        text: "คุณไม่มีสิทธิ์เข้าถึงหน้านี้ กรุณาติดต่อ Admin",
      });
      navigate("/");
      return;
    }
    setPagePermission(permissions?.mdRule);
  };

  return (
    <>
      <Navbar setSearchTerm={setSearchTerm} searchTerm={searchTerm} />
      <div className="m-1 sm:m-3 md:m-5 p-3 md:p-5 bg-white rounded-3xl">
        <Header lv1={"Setting"} lv2={"media_rule"} />
        <div className="flex items-center justify-between gap-3 mt-6 md:mt-10">
          <div className="font-poppins font-semibold text-xl sm:text-2xl">
            Media Rule
          </div>
          {page_permission?.create && (
            <button
              onClick={() =>
                navigate("/setting/media_rule/create", {
                  state: { isView: false },
                })
              }
              className="bg-primary hover:bg-primary-dark text-white text-sm font-poppins px-5 sm:w-[220px] h-11 rounded-lg shadow-sm transition-colors whitespace-nowrap"
            >
              New Media Rule +
            </button>
          )}
        </div>
        <Filter
          setFilterScreen={setFilterScreen}
          filter_screen={filter_screen}
          page_name={"mdRule"}
        />
        <div className="mt-2">
          {media_rules.length > 0 ? (
            <GridTable
              media_rules={media_rules}
              getMediaRulesData={getMediaRulesData}
              page_permission={page_permission}
            />
          ) : (
            <EmptyState
              loading={!rules_loaded}
              title="No media rules found"
              className="min-h-[360px]"
            />
          )}
        </div>
      </div>
    </>
  );
};

export default Media_rules;
