import { NextResponse } from "next/server";
import { auth } from "@/auth";
import {
  ImageValidationError,
  uploadBoardImage,
} from "@/lib/services/cloudinaryService";

export async function POST(request: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "로그인이 필요합니다." },
      { status: 401 },
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "이미지 파일을 선택해주세요." },
        { status: 400 },
      );
    }

    const url = await uploadBoardImage(file);
    return NextResponse.json({ url });
  } catch (error) {
    // 형식·크기 오류만 사용자에게 사유를 알린다. 설정·Cloudinary 오류의 내용은 밖으로 내보내지 않는다.
    if (error instanceof ImageValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    console.error("이미지 업로드 실패", error);
    return NextResponse.json(
      { error: "이미지 업로드에 실패했습니다." },
      { status: 500 },
    );
  }
}
